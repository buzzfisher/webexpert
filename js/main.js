const burger = document.getElementById('burger');
const nav = document.getElementById('nav');

burger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('nav--open');
    burger.setAttribute('aria-expanded', isOpen);
});

nav.addEventListener('click', (event) => {
    if (event.target.tagName === 'A') {
        nav.classList.remove('nav--open');
        burger.setAttribute('aria-expanded', 'false');
    }
});

const yearEl = document.getElementById('year');
if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
}

const header = document.querySelector('.site-header');
const onHeaderScroll = () => {
    header.classList.toggle('site-header--scrolled', window.scrollY > 10);
};
window.addEventListener('scroll', onHeaderScroll, { passive: true });
onHeaderScroll();

const cookieBanner = document.getElementById('cookieBanner');
const cookieAccept = document.getElementById('cookieAccept');

if (!localStorage.getItem('cookieConsent')) {
    cookieBanner.hidden = false;
}

cookieAccept.addEventListener('click', () => {
    localStorage.setItem('cookieConsent', 'accepted');
    cookieBanner.hidden = true;
});

if ('IntersectionObserver' in window) {
    const revealTargets = document.querySelectorAll(
        '.section h2, .section__lead, .service, .contact__info, .form'
    );

    revealTargets.forEach((target) => target.classList.add('reveal'));

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal--visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    revealTargets.forEach((target) => revealObserver.observe(target));
}

const FORM_ENDPOINT = 'https://functions.yandexcloud.net/d4evirg64grc9t93gkat';

const leadForm = document.getElementById('leadForm');

const selectBtn = document.getElementById('leadSubjectBtn');
const selectList = document.getElementById('leadSubjectList');
const subjectValueLabel = document.getElementById('leadSubjectValue');

if (selectBtn && selectList) {
    const closeList = () => {
        selectList.hidden = true;
        selectBtn.setAttribute('aria-expanded', 'false');
    };

    selectBtn.addEventListener('click', () => {
        const willOpen = selectList.hidden;
        selectList.hidden = !willOpen;
        selectBtn.setAttribute('aria-expanded', String(willOpen));
    });

    selectList.addEventListener('click', (event) => {
        const item = event.target.closest('li[data-value]');
        if (!item) {
            return;
        }
        selectList.querySelectorAll('li').forEach((li) => li.removeAttribute('aria-selected'));
        item.setAttribute('aria-selected', 'true');
        const hiddenInput = document.getElementById('leadSubject');
        hiddenInput.value = item.dataset.value;
        subjectValueLabel.textContent = item.dataset.value;
        closeList();
    });

    document.addEventListener('click', (event) => {
        if (!event.target.closest('.select')) {
            closeList();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeList();
        }
    });
}

if (leadForm) {
    const subjectSelect = document.getElementById('leadSubject');
    const status = document.getElementById('formStatus');

    document.querySelectorAll('[data-subject]').forEach((button) => {
        button.addEventListener('click', () => {
            subjectSelect.value = button.dataset.subject;
            if (subjectValueLabel) {
                subjectValueLabel.textContent = button.dataset.subject;
            }
        });
    });

    leadForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        status.className = 'form__status';

        if (!leadForm.checkValidity()) {
            leadForm.reportValidity();
            return;
        }

        if (!FORM_ENDPOINT) {
            status.textContent = 'Форма настраивается. Напишите напрямую: inbox@rybakov.expert или в Telegram.';
            status.classList.add('form__status--error');
            return;
        }

        const submitButton = leadForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;

        const leadData = new FormData(leadForm);
        const leadPayload = {
            form: 'lead',
            fields: {
                topic: leadData.get('Тема') || '',
                name: leadData.get('Имя') || '',
                contact: leadData.get('Контакт') || '',
                comment: leadData.get('Комментарий') || '',
                consent_privacy: leadData.get('Политика конфиденциальности') === 'Принимаю',
                consent_terms: leadData.get('Пользовательское соглашение') === 'Принимаю',
                consent_info: leadData.get('Информационные материалы') === 'Согласен',
                page: window.location.href,
                company: leadData.get('company') || '',
            },
        };

        try {
            const response = await fetch(FORM_ENDPOINT, {
                method: 'POST',
                body: JSON.stringify(leadPayload),
                headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
            });
            const data = await response.json().catch(() => null);

            if (response.ok && data && data.ok) {
                leadForm.reset();
                const formSuccess = document.getElementById('formSuccess');
                if (formSuccess) {
                    formSuccess.style.minHeight = `${leadForm.offsetHeight}px`;
                    leadForm.hidden = true;
                    formSuccess.hidden = false;
                } else {
                    status.textContent = 'Заявка отправлена. Свяжусь с вами в ближайшее время.';
                    status.classList.add('form__status--ok');
                }
            } else {
                const serverError = data && data.error ? ` (${data.error})` : '';
                status.textContent = `Не удалось отправить${serverError}. Напишите напрямую: inbox@rybakov.expert или в Telegram.`;
                status.classList.add('form__status--error');
            }
        } catch {
            status.textContent = 'Не удалось отправить. Напишите напрямую: inbox@rybakov.expert или в Telegram.';
            status.classList.add('form__status--error');
        } finally {
            submitButton.disabled = false;
        }
    });
}

const heroContent = document.querySelector('.hero__content');
const heroPhoto = document.querySelector('.hero__photo');

const syncHeroPhoto = () => {
    if (!heroContent || !heroPhoto) {
        return;
    }
    if (window.innerWidth <= 960) {
        heroPhoto.style.height = `${heroContent.offsetHeight}px`;
    } else {
        heroPhoto.style.height = '';
    }
};

window.addEventListener('resize', syncHeroPhoto);
window.addEventListener('load', syncHeroPhoto);
if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncHeroPhoto);
}
syncHeroPhoto();

const QUIZ_TOTAL = 20;

const QUIZ_SEGMENTS = [
    {
        maxScore: 16,
        title: 'Есть признаки критических системных проблем. Или ваша организация еще очень молода.',
        paragraphs: [],
        points: [
            'Вам стоит серьезно задуматься о текущей ситуации в организации.',
            'Очевидно, в процессе управления вы упускаете из внимания важные аспекты деятельности, влияющие на здоровье компании.',
            'Рекомендуем прибегнуть к <a href="index.html?subject=Диагностическая%20сессия#contacts" target="_blank" rel="noopener">«Диагностической сессии»</a>, которая дает более детальное видение ситуации.',
        ],
    },
    {
        maxScore: 33,
        title: 'Есть признаки системных проблем.',
        paragraphs: [],
        points: [
            'Вам стоит серьезно задуматься о текущей ситуации в организации.',
            'Возможно, в процессе управления вы упускаете из внимания важные аспекты деятельности, влияющие на здоровье компании.',
            'Рекомендуем прибегнуть к <a href="index.html?subject=Диагностическая%20сессия#contacts" target="_blank" rel="noopener">«Диагностической сессии»</a>, которая дает более детальное видение ситуации. По результатам диагностики вы сможете увереннее принимать управленческие решения о дальнейших действиях.',
            'Также рекомендуем обратить внимание на услугу <a href="index.html?subject=Бизнес-трекинг#contacts" target="_blank" rel="noopener">«Бизнес-трекинг»</a>. Это реальный и оптимальный по показателю «результат/ качество/ цена» способ достижения бизнес-целей.',
        ],
    },
    {
        maxScore: 50,
        title: 'Норма.',
        paragraphs: [],
        points: [
            'В целом у вашей организации нормальные показатели. Однако риск приближения к кризисному состоянию и границе выживания достаточно высок.',
            'Вам стоит задуматься о повышении устойчивости вашего бизнеса.',
            'Рекомендуем прибегнуть к <a href="index.html?subject=Диагностическая%20сессия#contacts" target="_blank" rel="noopener">«Диагностической сессии»</a>, которая дает более детальное видение ситуации. По результатам диагностики вы сможете увереннее принимать управленческие решения о дальнейших действиях.',
            'Также рекомендуем обратить внимание на услугу <a href="index.html?subject=Бизнес-трекинг#contacts" target="_blank" rel="noopener">«Бизнес-трекинг»</a>. Это реальный и оптимальный по показателю «результат/ качество/ цена» способ достижения бизнес-целей.',
        ],
    },
    {
        maxScore: 66,
        title: 'Хорошее состояние организации.',
        paragraphs: [],
        points: [
            'Ваши показатели выше среднего. Однако есть существенный потенциал роста.',
            'Для определения возможных направлений фокусировки усилий рекомендую прибегнуть к <a href="index.html?subject=Диагностическая%20сессия#contacts" target="_blank" rel="noopener">«Диагностической сессии»</a>. Результаты более глубокой диагностики позволят уверенно принимать управленческие решения.',
            'Если готовы активно действовать прямо сейчас, обращайтесь за услугой <a href="index.html?subject=Бизнес-трекинг#contacts" target="_blank" rel="noopener">«Бизнес-трекинг»</a>, позволяющей в 2 и более раза ускорять движение к бизнес-целям.',
        ],
    },
    {
        maxScore: 83,
        title: 'Очень хорошее состояние организации!',
        paragraphs: [
            'Ваши показатели существенно выше среднего.',
            'Желаю сохранять такой высокий уровень устойчивости и темпы развития!',
            'Для мониторинга здоровья пользуйтесь данным тестом, чтобы не упустить важные изменения состояния.',
        ],
        points: [],
    },
    {
        maxScore: 100,
        title: 'Превосходное состояние организации!',
        paragraphs: [
            'Ваш бизнес — пример для других!',
            'Желаю сохранять такой высокий уровень устойчивости и темпы развития!',
        ],
        points: [],
    },
];

const quizForm = document.getElementById('quizForm');

if (quizForm) {
    const progressText = document.getElementById('quizProgress');
    const bar = document.getElementById('quizBar');
    const submitBtn = document.getElementById('quizSubmit');
    const resultSection = document.getElementById('quizResult');
    let quizAnswers = null;

    const updateProgress = () => {
        const answered = quizForm.querySelectorAll('input[type="radio"]:checked').length;
        progressText.textContent = `Отвечено: ${answered} из ${QUIZ_TOTAL}`;
        bar.style.width = `${(answered / QUIZ_TOTAL) * 100}%`;
        submitBtn.disabled = answered < QUIZ_TOTAL;
    };

    quizForm.addEventListener('change', updateProgress);
    updateProgress();

    quizForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const answers = [];
        let total = 0;
        for (let i = 1; i <= QUIZ_TOTAL; i++) {
            const checked = quizForm.querySelector(`input[name="q${i}"]:checked`);
            if (!checked) {
                updateProgress();
                return;
            }
            answers.push(Number(checked.value));
            total += Number(checked.value);
        }
        const segment = QUIZ_SEGMENTS.find((s) => total <= s.maxScore)
            || QUIZ_SEGMENTS[QUIZ_SEGMENTS.length - 1];
        quizAnswers = { total, answers, segment };

        document.getElementById('quizResultTitle').textContent = segment.title;
        const body = document.getElementById('quizResultBody');
        body.innerHTML = '';
        segment.paragraphs.forEach((text) => {
            const p = document.createElement('p');
            p.textContent = text;
            body.appendChild(p);
        });
        if (segment.points.length) {
            const ol = document.createElement('ol');
            ol.className = 'quiz-result__points';
            segment.points.forEach((text) => {
                const li = document.createElement('li');
                li.innerHTML = text;
                ol.appendChild(li);
            });
            body.appendChild(ol);
        }
        resultSection.hidden = false;
        resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    const quizLeadForm = document.getElementById('quizLeadForm');
    quizLeadForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const status = document.getElementById('quizLeadStatus');
        status.className = 'form__status form__status--light';
        if (!quizLeadForm.checkValidity()) {
            quizLeadForm.reportValidity();
            return;
        }
        if (!quizAnswers) {
            return;
        }
        const quizData = new FormData(quizLeadForm);
        const quizFields = {
            contact: quizData.get('Контакт') || '',
            topic: 'Разбор результатов экспресс-оценки',
            source: 'Экспресс-оценка',
            segment: quizAnswers.segment.title,
            score: `${quizAnswers.total} из 100`,
            consent_privacy: quizData.get('Политика конфиденциальности') === 'Принимаю',
            consent_terms: quizData.get('Пользовательское соглашение') === 'Принимаю',
            consent_email: quizData.get('Рекомендации по e-mail') === 'Согласен',
            page: window.location.href,
            company: quizData.get('company') || '',
        };
        quizAnswers.answers.forEach((value, index) => {
            quizFields[`q${index + 1}`] = value;
        });

        const btn = quizLeadForm.querySelector('button[type="submit"]');
        btn.disabled = true;
        try {
            const response = await fetch(FORM_ENDPOINT, {
                method: 'POST',
                body: JSON.stringify({ form: 'quiz', fields: quizFields }),
                headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
            });
            const respData = await response.json().catch(() => null);
            if (response.ok && respData && respData.ok) {
                document.getElementById('quizLeadHead').hidden = true;
                quizLeadForm.hidden = true;
                document.getElementById('quizLeadSuccess').hidden = false;
            } else {
                const err = respData && respData.error ? ` (${respData.error})` : '';
                status.textContent = `Не удалось отправить${err}. Напишите напрямую: inbox@rybakov.expert.`;
                status.classList.add('form__status--error');
                btn.disabled = false;
            }
        } catch {
            status.textContent = 'Не удалось отправить. Напишите напрямую: inbox@rybakov.expert.';
            status.classList.add('form__status--error');
            btn.disabled = false;
        }
    });
}

const urlSubject = new URLSearchParams(window.location.search).get('subject');
const subjectSelectInput = document.getElementById('leadSubject');
if (urlSubject && subjectSelectInput) {
    subjectSelectInput.value = urlSubject;
    const label = document.getElementById('leadSubjectValue');
    if (label) {
        label.textContent = urlSubject;
    }
}

const quizBody = document.getElementById('quizBody');
const quizStartBtn = document.getElementById('quizStart');

if (quizBody && quizStartBtn) {
    quizBody.hidden = true;
    quizStartBtn.addEventListener('click', () => {
        quizBody.hidden = false;
        quizStartBtn.hidden = true;
        document.getElementById('quiz').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
}
