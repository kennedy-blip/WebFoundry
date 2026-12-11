import { APP_NAME, TAGLINE } from '../config.js';
import { courses, lessons } from '../data/courses.js';
import { loadProgress } from '../services/progress.js';

export function renderHome() {
  const state = loadProgress();
  const done = Object.keys(state.completed).length;
  return `
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">A free web development academy</span>
        <h1>Build skills by <span>building pages.</span></h1>
        <p>${TAGLINE} Learn HTML, CSS, and JavaScript through clear lessons, instant previews, and real projects.</p>
        <div class="hero-actions">
          <a class="button primary" href="#/courses">Start learning <span aria-hidden="true">→</span></a>
          <a class="text-link" href="#/courses">Explore courses</a>
        </div>
      </div>
      <div class="hero-preview" aria-label="Interactive product preview">
        <div class="preview-window">
          <div class="window-bar"><i></i><i></i><i></i><span>lesson-preview.html</span></div>
          <div class="preview-body">
            <div class="preview-code">
              <span><b>&lt;main&gt;</b></span><span>  <b>&lt;h1&gt;</b>Hello!<b>&lt;/h1&gt;</b></span><span>  <b>&lt;p&gt;</b>Keep building.<b>&lt;/p&gt;</b></span><span><b>&lt;/main&gt;</b></span>
            </div>
            <div class="preview-page"><div class="mini-card"><span class="mini-avatar">W</span><h3>Hello!</h3><p>Keep building.</p></div></div>
          </div>
        </div>
      </div>
    </section>
    <section class="course-section">
      <div class="section-heading"><div><span class="eyebrow">Choose a path</span><h2>Learn the foundations</h2></div><a class="text-link" href="#/courses">View all courses →</a></div>
      <div class="course-grid">
        ${courses.map(course => {
          const count = lessons.filter(l => l.courseId === course.id).length;
          return `<article class="course-card ${course.color}">
            <div class="course-icon" aria-hidden="true">${course.id === 'html' ? '&lt;/&gt;' : course.id === 'css' ? '#' : 'JS'}</div>
            <span class="course-difficulty">${course.difficulty}</span>
            <h3>${course.title}</h3>
            <p>${course.description}</p>
            <div class="course-meta"><span>${count} lessons & projects</span><span>${course.id.toUpperCase()}</span></div>
            <a class="button secondary" href="#/courses/${course.id}">View course</a>
          </article>`;
        }).join('')}
      </div>
    </section>
    <section class="process-section">
      <div class="section-heading centered"><span class="eyebrow">A simple loop</span><h2>Learn by doing</h2></div>
      <ol class="process-list">
        <li><span>01</span><h3>Learn</h3><p>Read concise notes and examples.</p></li>
        <li><span>02</span><h3>Try</h3><p>Edit real code in the playground.</p></li>
        <li><span>03</span><h3>Get feedback</h3><p>Run checks and fix clear problems.</p></li>
        <li><span>04</span><h3>Build</h3><p>Complete projects for your portfolio.</p></li>
      </ol>
    </section>
    <section class="benefit-strip">
      <article><strong>Free</strong><span>No subscriptions or locked lessons</span></article>
      <article><strong>Instant</strong><span>Live preview and friendly diagnostics</span></article>
      <article><strong>${done}</strong><span>Lessons completed locally</span></article>
    </section>
    <section class="cta">
      <h2>Ready to make something for the web?</h2>
      <p>No setup, no account, and no unnecessary theory.</p>
      <a class="button light" href="#/courses/html">Start with HTML</a>
    </section>`;
}
