const body = document.body;
const themeToggle = document.getElementById('themeToggle');
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
const readingProgress = document.getElementById('readingProgress');
const siteHeader = document.querySelector('.site-header');
const backgroundRegions = document.querySelectorAll('main, .footer, .whatsapp-float');
const mobileNavQuery = window.matchMedia('(max-width: 900px)');

if (mobileNavQuery.matches) navLinks.setAttribute('aria-hidden', 'true');

const savedTheme = localStorage.getItem('kilinton-theme');
const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
if (savedTheme === 'light' || (!savedTheme && prefersLight)) body.classList.add('light');

const updateThemeToggle = () => {
    const isLight = body.classList.contains('light');
    themeToggle.textContent = isLight ? '☾' : '☼';
    themeToggle.setAttribute('aria-label', `Switch to ${isLight ? 'dark' : 'light'} theme`);
    themeToggle.setAttribute('aria-pressed', String(isLight));
};

updateThemeToggle();

themeToggle.addEventListener('click', () => {
    body.classList.toggle('light');
    const isLight = body.classList.contains('light');
    updateThemeToggle();
    localStorage.setItem('kilinton-theme', isLight ? 'light' : 'dark');
});

let menuScrollY = 0;

const closeMenu = ({ restoreFocus = false } = {}) => {
    if (!navLinks.classList.contains('open')) return;

    navLinks.classList.remove('open');
    navLinks.setAttribute('aria-hidden', String(mobileNavQuery.matches));
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    siteHeader.classList.remove('menu-open');
    document.documentElement.classList.remove('menu-open');
    body.classList.remove('menu-open');
    body.style.removeProperty('--menu-scroll-offset');
    body.style.removeProperty('position');
    body.style.removeProperty('top');
    body.style.removeProperty('left');
    body.style.removeProperty('width');
    backgroundRegions.forEach(region => {
        region.removeAttribute('inert');
        region.removeAttribute('aria-hidden');
    });

    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, menuScrollY);
    window.requestAnimationFrame(() => {
        document.documentElement.style.removeProperty('scroll-behavior');
        updateScrollState();
    });

    if (restoreFocus) menuToggle.focus();
};

const openMenu = () => {
    menuScrollY = window.scrollY;
    body.style.setProperty('--menu-scroll-offset', `-${menuScrollY}px`);
    body.classList.add('menu-open');
    document.documentElement.classList.add('menu-open');
    siteHeader.classList.add('menu-open');
    navLinks.classList.add('open');
    navLinks.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close navigation');
    backgroundRegions.forEach(region => {
        region.setAttribute('inert', '');
        region.setAttribute('aria-hidden', 'true');
    });
    navLinks.querySelector('a').focus();
};

menuToggle.addEventListener('click', () => {
    if (navLinks.classList.contains('open')) {
        closeMenu({ restoreFocus: true });
    } else {
        openMenu();
    }
});

navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        closeMenu();
    });
});

document.addEventListener('keydown', event => {
    if (!navLinks.classList.contains('open')) return;

    if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu({ restoreFocus: true });
        return;
    }

    if (event.key === 'Tab') {
        const focusable = [menuToggle, ...navLinks.querySelectorAll('a, button')];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
});

window.matchMedia('(min-width: 901px)').addEventListener('change', event => {
    if (event.matches) closeMenu();
});

const currentYear = new Date().getFullYear();
document.getElementById('year').textContent = currentYear;

const portfolioYear = document.getElementById('portfolioYear');
const educationYear = document.getElementById('educationYear');
if (portfolioYear) portfolioYear.textContent = currentYear;
if (educationYear) educationYear.textContent = currentYear;

const streakBaseValue = 330;
const streakBaseDate = '2026-12-22';
const today = new Date();
const todayUTC = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
const baseParts = streakBaseDate.split('-').map(Number);
const baseUTC = Date.UTC(baseParts[0], baseParts[1] - 1, baseParts[2]);
const elapsedDays = Math.floor((todayUTC - baseUTC) / 86400000);
const languageStreak = streakBaseValue + Math.max(0, elapsedDays);

['languageStreak', 'interestStreak', 'aboutStreak'].forEach(id => {
    const element = document.getElementById(id);
    if (element) element.textContent = languageStreak;
});

let scrollUpdateScheduled = false;
function updateScrollState() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    readingProgress.style.transform = `scaleX(${progress})`;
    siteHeader.classList.toggle('scrolled', window.scrollY > 18);
}

const scheduleScrollUpdate = () => {
    if (scrollUpdateScheduled) return;
    scrollUpdateScheduled = true;
    window.requestAnimationFrame(() => {
        scrollUpdateScheduled = false;
        updateScrollState();
    });
};

window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
window.addEventListener('resize', scheduleScrollUpdate, { passive: true });
updateScrollState();

const sections = document.querySelectorAll('main section[id]');
const navAnchors = navLinks.querySelectorAll('a[href^="#"]');
const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            navAnchors.forEach(anchor => {
                anchor.classList.toggle('active', anchor.getAttribute('href') === `#${entry.target.id}`);
            });
        }
    });
}, { rootMargin: '-35% 0px -55% 0px' });
sections.forEach(section => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));

