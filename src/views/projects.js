import { lessons } from '../data/courses.js';
import { loadProgress } from '../services/progress.js';

export function renderProjects() {
  const state = loadProgress();
  const projects = lessons.filter(l => l.type === 'capstone');
  return `<section class="page-header"><span class="eyebrow">Build portfolio projects</span><h1>Projects</h1><p>Each project is a guided lesson with a real preview and completion check.</p></section>
    <div class="projects-grid">${projects.map(project => `<article class="project-card ${project.courseId}">
      <div class="project-preview"><div class="${project.courseId}-mock"></div></div>
      <div><span>${project.courseId.toUpperCase()}</span><h2>${project.title.replace('Capstone: ','')}</h2><p>${project.summary}</p><strong>${state.completed[project.id] ? '✓ Complete' : 'Not started'}</strong><a class="button secondary" href="#/lesson/${project.id}">${state.completed[project.id] ? 'Review project' : 'Start project'} →</a></div>
    </article>`).join('')}</div>`;
}
