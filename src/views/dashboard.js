import { APP_NAME } from '../config.js';
import { courses, lessons } from '../data/courses.js';
import { loadProgress, resetProgress } from '../services/progress.js';

export function renderDashboard() {
  const state = loadProgress();
  const completed = Object.keys(state.completed).length;
  const pct = Math.round(completed / lessons.length * 100);
  const recent = lessons.find(l => l.id === state.recentLesson);
  return `<section class="page-header"><span class="eyebrow">Your learning</span><h1>Dashboard</h1></section>
    <section class="stats-grid">
      <article><span>Overall progress</span><strong>${pct}%</strong><div class="progress"><span style="width:${pct}%"></span></div></article>
      <article><span>Experience points</span><strong>${state.xp} XP</strong></article>
      <article><span>Streak</span><strong>${state.streak.count || 0} day${state.streak.count === 1 ? '' : 's'}</strong></article>
    </section>
    <div class="dashboard-grid">
      <section><div class="section-heading"><h2>Course progress</h2></div>${courses.map(course => {
        const items = lessons.filter(l => l.courseId === course.id);
        const done = items.filter(l => state.completed[l.id]).length;
        return `<article class="progress-row"><div><strong>${course.title}</strong><span>${done} / ${items.length} lessons</span></div><div class="progress"><span style="width:${Math.round(done/items.length*100)}%"></span></div></article>`;
      }).join('')}</section>
      <section><div class="section-heading"><h2>Badges</h2></div><div class="badge-grid">${['First Steps','HTML Explorer','Stylist','Problem Solver','Builder'].map(name => `<article class="${state.badges.includes(name) ? 'earned' : ''}"><span aria-hidden="true">${state.badges.includes(name) ? '★' : '☆'}</span><strong>${name}</strong><small>${state.badges.includes(name) ? 'Earned' : 'Not yet earned'}</small></article>`).join('')}</div></section>
    </div>
    <section class="recent-section"><div><span>Continue learning</span><h2>${recent?.title || 'Start your first HTML lesson'}</h2></div><a class="button primary" href="#/lesson/${recent?.id || 'html-1'}">Continue →</a></section>
    <button class="danger-link" id="reset-progress" type="button">Reset all local progress</button>`;
}
