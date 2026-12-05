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

const calcModal = document.getElementById('calcModal');

if (calcModal) {
    const openBtn = document.getElementById('openCalculator');
    const ids = ['calcRevenue', 'calcProfit', 'calcImprove', 'calcRoiImprove', 'calcBreak', 'calcRoiBreak'];
    const inputs = Object.fromEntries(ids.map((id) => [id, document.getElementById(id)]));
    const el = (id) => document.getElementById(id);

    const MONTHS = [0, 6, 12, 18, 24, 30, 36];

    const fmt = (value) => Math.round(value).toLocaleString('ru-RU');
    const fmtSign = (value) => (value > 0 ? '+' : '') + fmt(value);

    const openModal = () => {
        calcModal.hidden = false;
        document.body.classList.add('modal-open');
    };

    const closeModal = () => {
        calcModal.hidden = true;
        document.body.classList.remove('modal-open');
    };

    openBtn.addEventListener('click', openModal);

    calcModal.querySelectorAll('[data-close]').forEach((node) => {
        node.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !calcModal.hidden) {
            closeModal();
        }
    });

    const renderChart = (profit, effectImprove, effectBreak) => {
        const maxTotal = profit + effectImprove + effectBreak;
        const scaleMax = Math.max(maxTotal, 1);

        el('calcYaxis').innerHTML = [1, 0.75, 0.5, 0.25, 0]
            .map((k) => `<span>${fmt(scaleMax * k)}</span>`)
            .join('');

        el('calcBars').innerHTML = MONTHS.map((month) => {
            const improve = effectImprove * Math.min(month / 24, 1);
            const brk = effectBreak * Math.max(0, (month - 24) / 12);
            const pct = (v) => (v / scaleMax) * 100;
            return `<div class="calc__bar">
                <div class="calc__seg calc__seg--base" style="height:${pct(profit)}%"></div>
                <div class="calc__seg calc__seg--improve" style="height:${pct(improve)}%"></div>
                <div class="calc__seg calc__seg--break" style="height:${pct(brk)}%"></div>
            </div>`;
        }).join('');

        el('calcMonths').innerHTML = MONTHS.map((m) => `<span>${m}</span>`).join('');
    };

    const recalculate = () => {
        const revenue = parseFloat(inputs.calcRevenue.value) || 0;
        const profit = parseFloat(inputs.calcProfit.value) || 0;
        const improve = parseFloat(inputs.calcImprove.value) || 0;
        const roiImprove = parseFloat(inputs.calcRoiImprove.value) || 0;
        const brk = parseFloat(inputs.calcBreak.value) || 0;
        const roiBreak = parseFloat(inputs.calcRoiBreak.value) || 0;

        const effectImprove = improve * roiImprove / 100;
        const effectBreak = brk * roiBreak / 100;
        const total = effectImprove + effectBreak;
        const invested = improve + brk;
        const margin = revenue > 0 ? Math.round((profit / revenue) * 100) : 0;
        const pctImprove = profit > 0 ? Math.round((effectImprove / profit) * 100) : 0;
        const pctTotal = profit > 0 ? Math.round((total / profit) * 100) : 0;

        el('valRevenue').textContent = `${fmt(revenue)} млн ₽`;
        el('valProfit').textContent = `${fmt(profit)} млн ₽`;
        el('valMargin').textContent = `${margin}%`;
        el('valImprove').textContent = `${fmt(improve)} млн ₽`;
        el('valRoiImprove').textContent = `${fmt(roiImprove)}%`;
        el('valBreak').textContent = `${fmt(brk)} млн ₽`;
        el('valRoiBreak').textContent = `${fmt(roiBreak)}%`;

        el('resTotal').textContent = `${fmtSign(total)} млн ₽`;
        el('resPercent').textContent = `+${pctTotal}%`;
        el('cardNow').textContent = `${fmt(profit)} млн ₽`;
        el('cardImprove').textContent = `${fmt(profit + effectImprove)} млн ₽`;
        el('tagImprove').textContent = `+${pctImprove}%`;
        el('cardBreak').textContent = `${fmt(profit + total)} млн ₽`;
        el('tagBreak').textContent = `+${pctTotal}%`;
        el('extraImprove').textContent = `${fmtSign(effectImprove)} млн ₽`;
        el('extraBreak').textContent = `${fmtSign(effectBreak)} млн ₽`;
        el('extraInvested').textContent = `${fmt(invested)} млн ₽`;

        renderChart(profit, effectImprove, effectBreak);
    };

    Object.values(inputs).forEach((input) => input.addEventListener('input', recalculate));
    recalculate();
}

if ('IntersectionObserver' in window) {
    const revealTargets = document.querySelectorAll(
        '.section h2, .section__lead, .service, .case__intro, .case__card, .case__aside'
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

const FORM_ENDPOINT = '';

const leadForm = document.getElementById('leadForm');

if (leadForm) {
    const subjectSelect = document.getElementById('leadSubject');
    const status = document.getElementById('formStatus');

    document.querySelectorAll('[data-subject]').forEach((button) => {
        button.addEventListener('click', () => {
            subjectSelect.value = button.dataset.subject;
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

            if (response.ok) {
                leadForm.reset();
                status.textContent = 'Заявка отправлена. Свяжусь с вами в ближайшее время.';
                status.classList.add('form__status--ok');
            } else {
                throw new Error('Request failed');
            }
        } catch {
            status.textContent = 'Не удалось отправить. Напишите напрямую: inbox@rybakov.expert или в Telegram.';
            status.classList.add('form__status--error');
        } finally {
            submitButton.disabled = false;
        }
    });
}
