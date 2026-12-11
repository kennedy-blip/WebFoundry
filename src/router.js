import { APP_NAME } from './config.js';
import { renderHome } from './views/home.js';
import { renderCourses, renderCourse } from './views/courses.js';
import { renderLesson } from './views/lesson.js';
import { renderDashboard } from './views/dashboard.js';
import { renderProjects } from './views/projects.js';

let routeState = {};

export function navigate(path) {
  location.hash = path;
}

export function getRouteState() {
  return routeState;
}

export function initRouter() {
  window.addEventListener('hashchange', route);
  route();
}

function shell(content, active = '') {
  return `
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header">
      <a class="brand" href="#/" aria-label="${APP_NAME} home">
        <span class="brand-mark" aria-hidden="true">W</span><span>${APP_NAME}</span>
      </a>
      <button class="nav-toggle" aria-expanded="false" aria-controls="main-nav" aria-label="Open navigation">☰</button>
      <nav id="main-nav" class="main-nav" aria-label="Primary navigation">
        <a href="#/" ${active === 'home' ? 'aria-current="page"' : ''}>Home</a>
        <a href="#/courses" ${active === 'courses' ? 'aria-current="page"' : ''}>Courses</a>
        <a href="#/projects" ${active === 'projects' ? 'aria-current="page"' : ''}>Projects</a>
        <a class="nav-dashboard" href="#/dashboard" ${active === 'dashboard' ? 'aria-current="page"' : ''}>Dashboard</a>
      </nav>
    </header>
    <main id="main" class="site-main">${content}</main>
    <footer class="site-footer">
      <a class="brand brand-footer" href="#/"> <span class="brand-mark">W</span>${APP_NAME}</a>
      <p>Free lessons. Local progress. No account required.</p>
    </footer>`;
}

function route() {
  const hash = location.hash.slice(1) || '/';
  const parts = hash.split('/').filter(Boolean);
  let output;
  routeState = {};

  if (parts.length === 0) output = shell(renderHome(), 'home');
  else if (parts[0] === 'courses' && parts.length === 1) output = shell(renderCourses(), 'courses');
  else if (parts[0] === 'courses' && parts[1]) output = shell(renderCourse(parts[1]), 'courses');
  else if (parts[0] === 'lesson' && parts[1]) output = shell(renderLesson(parts[1]), 'courses');
  else if (parts[0] === 'dashboard') output = shell(renderDashboard(), 'dashboard');
  else if (parts[0] === 'projects') output = shell(renderProjects(), 'projects');
  else output = shell(`
    <section class="not-found">
      <span class="eyebrow">404</span>
      <h1>That page wandered off.</h1>
      <p>Try one of the learning paths instead.</p>
      <a class="button primary" href="#/courses">Browse courses</a>
    </section>`);

  document.querySelector('#app').innerHTML = output;
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.main-nav');
  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('open', !open);
  });
  document.querySelector('#reset-progress')?.addEventListener('click', () => {
    if (confirm('Reset all local WebFoundry progress, drafts, XP, and badges?')) {
      import('./services/progress.js').then(({ resetProgress }) => {
        resetProgress();
        location.hash = '#/dashboard';
        route();
      });
    }
  });
  window.scrollTo({ top: 0, behavior: 'instant' });
  window.dispatchEvent(new CustomEvent('webfoundry:route'));
}
