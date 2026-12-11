import { courses, lessons } from '../data/courses.js';
import { loadProgress } from '../services/progress.js';

export function renderCourses() {
  const state = loadProgress();
  return `<section class="page-header"><span class="eyebrow">Learning paths</span><h1>Choose your next skill</h1><p>Start anywhere. Every lesson is free and stays saved in this browser.</p></section>
    <div class="course-directory">${courses.map(course => {
      const items = lessons.filter(l => l.courseId === course.id);
      const done = items.filter(l => state.completed[l.id]).length;
      const pct = Math.round(done / items.length * 100);
      return `<article class="directory-card ${course.color}">
        <div class="directory-main"><div class="course-icon">${course.id === 'html' ? '&lt;/&gt;' : course.id === 'css' ? '#' : 'JS'}</div><div><span class="course-difficulty">${course.difficulty}</span><h2>${course.title}</h2><p>${course.description}</p></div></div>
        <div class="directory-stats"><span>${items.length} lessons & projects</span><strong>${pct}% complete</strong><div class="progress"><span style="width:${pct}%"></span></div></div>
        <a class="button secondary" href="#/courses/${course.id}">${done ? 'Continue course' : 'Start course'} →</a>
      </article>`;
    }).join('')}</div>`;
}

export function renderCourse(courseId) {
  const course = courses.find(c => c.id === courseId);
  if (!course) return renderNotFound();
  const items = lessons.filter(l => l.courseId === courseId).sort((a,b) => a.order-b.order);
  const state = loadProgress();
  const done = items.filter(l => state.completed[l.id]).length;
  const pct = Math.round(done / items.length * 100);
  const next = items.find(l => !state.completed[l.id]) || items[0];
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="#/courses">Courses</a><span>/</span><span>${course.title}</span></nav>
    <section class="course-hero ${course.color}">
      <div><span class="eyebrow">${course.difficulty} learning path</span><h1>${course.title}</h1><p>${course.description}</p><h2>What you'll learn</h2><ul>${items.slice(0,4).map(l => `<li>${l.objectives[0]}</li>`).join('')}</ul></div>
      <aside class="course-progress-card"><span>Your progress</span><strong>${done} of ${items.length} complete</strong><div class="progress large"><span style="width:${pct}%"></span></div><a class="button primary" href="#/lesson/${next.id}">${done ? 'Continue learning' : 'Start first lesson'} →</a></aside>
    </section>
    <section class="lesson-list-section"><div class="section-heading"><h2>Course lessons</h2><span>${items.length} items</span></div>
      <ol class="lesson-list">${items.map((lesson, i) => `<li>
        <div class="lesson-number">${state.completed[lesson.id] ? '✓' : i + 1}</div>
        <div><span>${lesson.type === 'capstone' ? 'Capstone project' : `Lesson ${i + 1}`}</span><h3><a href="#/lesson/${lesson.id}">${lesson.title}</a></h3><p>${lesson.summary}</p></div>
        <div class="lesson-time">${lesson.minutes} min</div><a class="lesson-arrow" href="#/lesson/${lesson.id}" aria-label="Open ${lesson.title}">→</a>
      </li>`).join('')}</ol>
    </section>`;
}

function renderNotFound() {
  return `<section class="not-found"><h1>Course not found</h1><a class="button primary" href="#/courses">Browse courses</a></section>`;
}
