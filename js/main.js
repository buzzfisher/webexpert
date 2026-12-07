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

document.getElementById('year').textContent = new Date().getFullYear();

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

const FORM_ENDPOINT = 'https://formspree.io/f/xeakqbwk';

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

        try {
            const response = await fetch(FORM_ENDPOINT, {
                method: 'POST',
                body: new FormData(leadForm),
                headers: { Accept: 'application/json' },
            });
            const data = await response.json().catch(() => null);

            if (response.ok) {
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
