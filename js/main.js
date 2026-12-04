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

const calculator = document.getElementById('calculator');

if (calculator) {
    const fields = ['calcProfit', 'calcImprove', 'calcBreak', 'calcBoost']
        .map((id) => document.getElementById(id));
    const out = {
        improve: document.getElementById('resImprove'),
        brk: document.getElementById('resBreak'),
        total: document.getElementById('resTotal'),
        percent: document.getElementById('resPercent'),
    };

    const format = (value) => {
        const rounded = Math.round(value);
        return (rounded > 0 ? '+' : '') + rounded.toLocaleString('ru-RU');
    };

    const recalculate = () => {
        const [profit, improve, brk, boost] = fields.map((f) => parseFloat(f.value) || 0);
        const factor = boost / 20;
        const effectImprove = improve * factor;
        const effectBreak = brk * 5 * factor;
        const total = effectImprove + effectBreak;
        const percent = profit > 0 ? Math.round((total / profit) * 100) : 0;

        out.improve.textContent = `${format(effectImprove)} млн ₽`;
        out.brk.textContent = `${format(effectBreak)} млн ₽`;
        out.total.textContent = `${format(total)} млн ₽`;
        out.percent.textContent = `+${percent}%`;
    };

    fields.forEach((field) => field.addEventListener('input', recalculate));
    recalculate();
}
