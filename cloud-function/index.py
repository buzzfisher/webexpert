import base64
import json
import os
import re
import urllib.error
import urllib.request

FORMS_API = 'https://api.forms.yandex.net/v1/surveys'

ALLOWED_ORIGINS = {
    'https://rybakov.expert',
    'https://www.rybakov.expert',
}
_extra_origin = os.environ.get('ALLOWED_ORIGIN', '').strip().rstrip('/')
if _extra_origin:
    ALLOWED_ORIGINS.add(_extra_origin)

LEAD_FORM_ID = os.environ.get('LEAD_FORM_ID', '').strip()
QUIZ_FORM_ID = os.environ.get('QUIZ_FORM_ID', '').strip()
FORMS_TOKEN = os.environ.get('FORMS_TOKEN', '').strip()
ORG_ID = os.environ.get('ORG_ID', '').strip()

LEAD_TEXT_FIELDS = ('topic', 'name', 'contact', 'comment', 'page')
LEAD_BOOL_FIELDS = ('consent_privacy', 'consent_terms', 'consent_info')
QUIZ_TEXT_FIELDS = ('contact', 'topic', 'source', 'segment', 'score', 'page')
QUIZ_BOOL_FIELDS = ('consent_privacy', 'consent_terms', 'consent_email')

_form_cache = {}


def _cors_headers(event):
    headers = (event or {}).get('headers') or {}
    origin = headers.get('Origin') or headers.get('origin') or ''
    allow = origin if origin in ALLOWED_ORIGINS else 'https://rybakov.expert'
    return {
        'Access-Control-Allow-Origin': allow,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Accept',
        'Access-Control-Max-Age': '86400',
        'Vary': 'Origin',
    }


def _respond(status, payload, event):
    headers = {'Content-Type': 'application/json; charset=utf-8'}
    headers.update(_cors_headers(event))
    return {
        'statusCode': status,
        'headers': headers,
        'body': json.dumps(payload, ensure_ascii=False),
    }


def _forms_headers():
    headers = {'Content-Type': 'application/json', 'Accept': 'application/json'}
    if FORMS_TOKEN:
        headers['Authorization'] = f'OAuth {FORMS_TOKEN}'
    if ORG_ID:
        headers['X-Org-Id'] = ORG_ID
    return headers


def _get_option_map(survey_id):
    if survey_id in _form_cache:
        return _form_cache[survey_id]
    req = urllib.request.Request(
        f'{FORMS_API}/{survey_id}/form',
        headers=_forms_headers(),
        method='GET',
    )
    with urllib.request.urlopen(req, timeout=4) as resp:
        data = json.loads(resp.read().decode('utf-8'))
    mapping = {}
    for page in data.get('pages') or []:
        for item in page.get('items') or []:
            qid = item.get('id')
            opts = item.get('items') or []
            if qid and opts:
                mapping[qid] = {
                    str(opt.get('label')): str(opt.get('id'))
                    for opt in opts
                    if opt.get('id') is not None
                }
    _form_cache[survey_id] = mapping
    return mapping


def _clean_text(value, max_len=4000):
    if value is None:
        return ''
    return str(value).strip()[:max_len]


def _clean_bool(value):
    if isinstance(value, bool):
        return value
    if isinstance(value, str):
        return value.strip().lower() in ('true', '1', 'yes', 'on', 'согласен', 'принимаю')
    return bool(value)


def _valid_contact(contact):
    if not contact or len(contact) > 200:
        return False
    if '@' in contact:
        return bool(re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', contact))
    digits = re.sub(r'\D', '', contact)
    return 10 <= len(digits) <= 15


def _submit_to_yandex(survey_id, payload):
    req = urllib.request.Request(
        f'{FORMS_API}/{survey_id}/form',
        data=json.dumps(payload, ensure_ascii=False).encode('utf-8'),
        headers=_forms_headers(),
        method='POST',
    )
    with urllib.request.urlopen(req, timeout=5) as resp:
        return json.loads(resp.read().decode('utf-8'))


def handler(event, context):
    method = ((event or {}).get('httpMethod') or 'POST').upper()
    if method == 'OPTIONS':
        return {'statusCode': 204, 'headers': _cors_headers(event), 'body': ''}
    if method != 'POST':
        return _respond(405, {'ok': False, 'error': 'Method not allowed'}, event)

    try:
        raw_body = (event or {}).get('body') or ''
        if (event or {}).get('isBase64Encoded'):
            raw_body = base64.b64decode(raw_body).decode('utf-8')
        data = json.loads(raw_body) if raw_body else {}
    except (ValueError, UnicodeDecodeError):
        return _respond(400, {'ok': False, 'error': 'Некорректный формат запроса.'}, event)

    if not isinstance(data, dict):
        return _respond(400, {'ok': False, 'error': 'Некорректный формат запроса.'}, event)

    fields = data.get('fields')
    if not isinstance(fields, dict):
        fields = data

    if _clean_text(fields.get('company'), 100):
        return _respond(200, {'ok': True}, event)

    form_type = _clean_text(data.get('form') or fields.get('form'), 20)
    contact = _clean_text(fields.get('contact'), 200)

    if not _valid_contact(contact):
        return _respond(400, {'ok': False, 'error': 'Укажите корректный телефон или e-mail.'}, event)
    if not _clean_bool(fields.get('consent_privacy')) or not _clean_bool(fields.get('consent_terms')):
        return _respond(
            400,
            {'ok': False, 'error': 'Необходимо принять Политику конфиденциальности и Пользовательское соглашение.'},
            event,
        )

    try:
        if form_type == 'lead':
            if not LEAD_FORM_ID:
                return _respond(500, {'ok': False, 'error': 'Форма заявки не настроена.'}, event)
            payload = {k: _clean_text(fields.get(k)) for k in LEAD_TEXT_FIELDS}
            payload['contact'] = contact
            for key in LEAD_BOOL_FIELDS:
                payload[key] = _clean_bool(fields.get(key))
            result = _submit_to_yandex(LEAD_FORM_ID, payload)

        elif form_type == 'quiz':
            if not QUIZ_FORM_ID:
                return _respond(500, {'ok': False, 'error': 'Форма квиза не настроена.'}, event)
            payload = {k: _clean_text(fields.get(k)) for k in QUIZ_TEXT_FIELDS}
            payload['contact'] = contact
            for key in QUIZ_BOOL_FIELDS:
                payload[key] = _clean_bool(fields.get(key))

            option_map = _get_option_map(QUIZ_FORM_ID)
            for i in range(1, 21):
                key = f'q{i}'
                score = str(fields.get(key, '')).strip()
                if score not in ('1', '2', '3', '4', '5'):
                    return _respond(400, {'ok': False, 'error': f'Некорректный ответ на вопрос {i}.'}, event)
                opt_id = (option_map.get(key) or {}).get(score)
                if not opt_id:
                    return _respond(502, {'ok': False, 'error': 'Не удалось сопоставить варианты ответа формы.'}, event)
                payload[key] = [opt_id]

            result = _submit_to_yandex(QUIZ_FORM_ID, payload)
        else:
            return _respond(400, {'ok': False, 'error': 'Неизвестный тип формы.'}, event)

    except urllib.error.HTTPError as exc:
        detail = exc.read().decode('utf-8', errors='replace')[:300]
        print(f'Yandex Forms HTTP {exc.code}: {detail}')
        return _respond(
            502,
            {'ok': False, 'error': 'Сервис форм временно недоступен. Попробуйте позже или напишите на inbox@rybakov.expert.'},
            event,
        )
    except Exception as exc:
        print(f'Function error: {exc!r}')
        return _respond(
            502,
            {'ok': False, 'error': 'Не удалось отправить заявку. Попробуйте позже или напишите на inbox@rybakov.expert.'},
            event,
        )

    return _respond(200, {'ok': True, 'answer_id': result.get('answer_id')}, event)
