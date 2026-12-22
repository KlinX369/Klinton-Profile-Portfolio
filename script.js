const body = document.body;
const themeToggle = document.getElementById('themeToggle');
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
const readingProgress = document.getElementById('readingProgress');

const savedTheme = localStorage.getItem('kilinton-theme');
if (savedTheme === 'light') body.classList.add('light');
themeToggle.textContent = body.classList.contains('light') ? '☾' : '☼';

themeToggle.addEventListener('click', () => {
    body.classList.toggle('light');
    const isLight = body.classList.contains('light');
    themeToggle.textContent = isLight ? '☾' : '☼';
    localStorage.setItem('kilinton-theme', isLight ? 'light' : 'dark');
});

menuToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    body.classList.toggle('menu-open', open);
});

navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        body.classList.remove('menu-open');
    });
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

window.addEventListener('scroll', () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    readingProgress.style.width = `${progress}%`;

    const header = document.querySelector('.site-header');
    header.classList.toggle('scrolled', window.scrollY > 18);
}, { passive: true });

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

