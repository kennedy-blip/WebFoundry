import { lessons, courses } from '../data/courses.js';
import { loadProgress } from '../services/progress.js';
import { Playground } from '../playground/workspace.js';

export function renderLesson(lessonId) {
  const lesson = lessons.find(l => l.id === lessonId);
  if (!lesson) return `<section class="not-found"><h1>Lesson not found</h1><a class="button primary" href="#/courses">Browse courses</a></section>`;
  const course = courses.find(c => c.id === lesson.courseId);
  const state = loadProgress();
  const index = lessons.filter(l => l.courseId === lesson.courseId).sort((a,b)=>a.order-b.order).findIndex(l => l.id === lesson.id);
  const list = lessons.filter(l => l.courseId === lesson.courseId).sort((a,b)=>a.order-b.order);
  const previous = list[index - 1];
  const next = list[index + 1];

  const content = lesson.content.map(block => {
    if (block.type === 'heading') return `<h2>${block.text}</h2>`;
    if (block.type === 'text') return `<p>${block.text}</p>`;
    if (block.type === 'code') return `<div class="annotated-example"><div class="example-label">${block.label || 'Example'}</div><pre><code>${escapeHtml(block.text)}</code></pre></div>`;
    if (block.type === 'tip') return `<aside class="lesson-tip"><strong>Tip</strong><p>${block.text}</p></aside>`;
    if (block.type === 'warning') return `<aside class="lesson-tip warning"><strong>Common mistake</strong><p>${block.text}</p></aside>`;
    if (block.type === 'diagram') return renderDiagram(block.diagram);
    if (block.type === 'list') return `<ul>${block.items.map(i=>`<li>${i}</li>`).join('')}</ul>`;
    return '';
  }).join('');

  queueMicrotask(() => {
    new Playground(document.querySelector('#playground'), lesson);
    document.querySelectorAll('[data-hint]').forEach((button, i) => button.addEventListener('click', () => {
      const box = button.nextElementSibling;
      box.hidden = false;
      button.disabled = true;
      button.textContent = `Hint ${i + 1} shown`;
    }));
    document.querySelector('#show-solution')?.addEventListener('click', () => {
      if (!confirm('Show the solution? It will replace the code in this lesson workspace.')) return;
      const progress = loadProgress();
      progress.drafts[lesson.id] = structuredClone(lesson.solution);
      localStorage.setItem('webfoundry.progress.v1', JSON.stringify(progress));
      new Playground(document.querySelector('#playground'), {...lesson});
    });
  });

  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="#/courses">Courses</a><span>/</span><a href="#/courses/${course.id}">${course.title}</a><span>/</span><span>${lesson.title}</span></nav>
    <header class="lesson-header"><div><span class="eyebrow">${lesson.type === 'capstone' ? 'Capstone project' : `Lesson ${index + 1} of ${list.length}`}</span><h1>${lesson.title}</h1><p>${lesson.summary}</p></div><div class="lesson-status"><span>${lesson.minutes} min</span><strong>${state.completed[lesson.id] ? '✓ Completed' : 'In progress'}</strong></div></header>
    <div class="lesson-layout">
      <article class="lesson-notes"><h2>Learning objectives</h2><ul class="objectives">${lesson.objectives.map(o=>`<li>${o}</li>`).join('')}</ul>${content}</article>
      <aside class="lesson-support">
        <section><h2>Task</h2><p>${lesson.instructions}</p></section>
        <section class="hints"><h2>Hints</h2>${lesson.hints.map((hint,i)=>`<div><button type="button" data-hint="true">Reveal hint ${i+1}</button><p hidden>${escapeHtml(hint)}</p></div>`).join('')}</section>
        <section><button class="solution-button" id="show-solution" type="button">Show solution</button></section>
      </aside>
    </div>
    <section class="workspace-section"><div class="section-heading"><div><span class="eyebrow">Practice</span><h2>Edit, run, and check</h2></div></div><div id="playground"></div></section>
    <nav class="lesson-nav" aria-label="Lesson navigation">${previous ? `<a href="#/lesson/${previous.id}"><span>Previous lesson</span><strong>← ${previous.title}</strong></a>` : '<span></span>'}${next ? `<a class="next" href="#/lesson/${next.id}"><span>Next lesson</span><strong>${next.title} →</strong></a>` : `<a class="next" href="#/dashboard"><span>Finished</span><strong>View dashboard →</strong></a>`}</nav>`;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
}

function renderDiagram(name) {
  if (name === 'html-element') return `<figure class="diagram"><svg viewBox="0 0 620 180" role="img" aria-label="Anatomy of an HTML element"><rect x="20" y="50" width="580" height="80" rx="12" fill="#eef8f6"/><text x="52" y="102" fill="#102a43" font-size="28">&lt;a</text><text x="110" y="102" fill="#008c7a" font-size="22">href="/learn"</text><text x="280" y="102" fill="#102a43" font-size="28">&gt;Learn&lt;/a&gt;</text><path d="M60 42v-20m0 0h120" stroke="#d69e2e" stroke-width="3"/><text x="188" y="28" fill="#7a5a12">opening tag</text><path d="M510 138v20m0 0h-150" stroke="#d69e2e" stroke-width="3"/><text x="250" y="170" fill="#7a5a12">closing tag</text></svg><figcaption>Opening tag, content, and closing tag make a complete HTML element.</figcaption></figure>`;
  if (name === 'dom-tree') return `<figure class="diagram"><svg viewBox="0 0 620 220" role="img" aria-label="HTML document DOM tree"><g fill="#eef8f6" stroke="#008c7a"><rect x="260" y="20" width="100" height="44" rx="8"/><rect x="90" y="100" width="120" height="44" rx="8"/><rect x="410" y="100" width="120" height="44" rx="8"/><rect x="40" y="180" width="110" height="30" rx="6"/><rect x="190" y="180" width="110" height="30" rx="6"/><rect x="360" y="180" width="110" height="30" rx="6"/><rect x="510" y="180" width="80" height="30" rx="6"/></g><g fill="#102a43" text-anchor="middle"><text x="310" y="48">html</text><text x="150" y="128">head</text><text x="470" y="128">body</text><text x="95" y="201">header</text><text x="245" y="201">main</text><text x="415" y="201">section</text><text x="550" y="201">footer</text></g><g stroke="#94a9b5"><path d="M310 64v36M310 100H150M310 100h160M150 144v36m95-36v36M470 144v36m80-36v36"/></g></svg><figcaption>The DOM is a hierarchy of elements, with html at the root.</figcaption></figure>`;
  if (name === 'box-model') return `<figure class="diagram"><svg viewBox="0 0 620 240" role="img" aria-label="CSS box model"><rect x="70" y="35" width="480" height="170" fill="#fef8e7" stroke="#d69e2e"/><rect x="130" y="70" width="360" height="100" fill="#e7f6f3" stroke="#008c7a"/><rect x="190" y="105" width="240" height="30" fill="#102a43"/><g fill="#102a43" text-anchor="middle"><text x="310" y="125" fill="#fff">content</text><text x="310" y="92">padding</text><text x="310" y="58">border</text><text x="310" y="220">margin</text></g></svg><figcaption>Margin adds outside space, border surrounds padding, and padding adds inside space.</figcaption></figure>`;
  return `<figure class="diagram"><svg viewBox="0 0 620 220" role="img" aria-label="JavaScript responds to a DOM event"><rect x="50" y="70" width="130" height="70" rx="12" fill="#e7f6f3" stroke="#008c7a"/><text x="115" y="112" text-anchor="middle" fill="#102a43">Button</text><path d="M180 105h130" stroke="#d69e2e" stroke-width="5"/><polygon points="310,105 295,96 295,114" fill="#d69e2e"/><rect x="310" y="70" width="130" height="70" rx="12" fill="#fff4dc" stroke="#d69e2e"/><text x="375" y="112" text-anchor="middle" fill="#102a43">Click event</text><path d="M440 105h70" stroke="#008c7a" stroke-width="5"/><polygon points="510,105 495,96 495,114" fill="#008c7a"/><rect x="510" y="70" width="70" height="70" rx="12" fill="#102a43"/><text x="545" y="112" text-anchor="middle" fill="#fff">JS</text></svg><figcaption>A DOM event reaches JavaScript, which can update text or styles.</figcaption></figure>`;
}
