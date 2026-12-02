'use strict';

const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('#main-nav');
const mobileNav = window.matchMedia('(max-width: 700px)');

function setNavigationOpen(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}

document.querySelector('.site-header').classList.add('nav-enhanced');
toggle.hidden = false;
toggle.addEventListener('click', () => setNavigationOpen(!nav.classList.contains('open')));

nav.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || !nav.classList.contains('open')) return;

  setNavigationOpen(false);
  const section = document.getElementById(link.hash.slice(1));
  section.tabIndex = -1;
  section.focus({ preventScroll: true });
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !nav.classList.contains('open')) return;
  setNavigationOpen(false);
  toggle.focus();
});

document.addEventListener('click', (event) => {
  if (!nav.contains(event.target) && !toggle.contains(event.target)) setNavigationOpen(false);
});

mobileNav.addEventListener('change', () => setNavigationOpen(false));

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });

  document.querySelectorAll('.reveal').forEach((section) => {
    section.classList.add('watch');
    observer.observe(section);
  });
}

const filters = document.querySelector('.filters');
const dishList = document.querySelector('#dish-list');
const menuStatus = document.querySelector('#menu-status');
const buttons = [...filters.querySelectorAll('button')];
const panels = [...dishList.querySelectorAll('.menu-panel')];

dishList.classList.add('menu-enhanced');
panels.slice(1).forEach((panel) => { panel.hidden = true; });
filters.hidden = false;
filters.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-filter]');
  if (!button || button.getAttribute('aria-pressed') === 'true') return;

  const category = button.dataset.filter;
  for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));

  const selectedPanel = panels.find((panel) => panel.dataset.category === category);
  for (const panel of panels) panel.hidden = panel !== selectedPanel;

  menuStatus.textContent = `Категория «${button.textContent.trim()}». Позиций: ${selectedPanel.querySelectorAll('.dish').length}.`;
  if (!reducedMotion.matches) {
    selectedPanel.classList.remove('is-changing');
    void selectedPanel.offsetWidth;
    selectedPanel.classList.add('is-changing');
  }
});

const form = document.querySelector('.booking-form');
const date = document.querySelector('#date');
const time = document.querySelector('#time');
const guests = document.querySelector('#guests');
const bookingStatus = document.querySelector('#booking-status');
const localDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Moscow' });
const readableDate = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});

date.min = localDate.format(new Date());

form.addEventListener('input', () => {
  date.min = localDate.format(new Date());
  bookingStatus.textContent = '';
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  date.min = localDate.format(new Date());
  if (!form.reportValidity()) return;

  const selectedDate = readableDate.format(date.valueAsDate);
  const selectedGuests = guests.selectedOptions[0].textContent;
  bookingStatus.textContent = `${selectedDate} в ${time.value}, ${selectedGuests}. Заявка не отправлена.`;
});

form.querySelector('button[type="submit"]').disabled = false;
