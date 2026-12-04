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
