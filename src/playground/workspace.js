import { EditorView, basicSetup } from 'codemirror';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import { lintGutter, linter } from '@codemirror/lint';
import { parse } from 'acorn';
import { loadProgress, saveDraft, completeLesson } from '../services/progress.js';
import { lessons } from '../data/courses.js';

const safeString = value => {
  try {
    if (typeof value === 'string') return value;
    if (value === undefined) return 'undefined';
    if (value === null) return 'null';
    if (typeof value === 'function') return `[Function ${value.name || 'anonymous'}]`;
    if (typeof value === 'symbol') return String(value);
    if (typeof value === 'bigint') return `${value.toString()}n`;
    const seen = new WeakSet();
    return JSON.stringify(value, (key, item) => {
      if (typeof item === 'bigint') return `${item.toString()}n`;
      if (typeof item === 'object' && item !== null) {
        if (seen.has(item)) return '[Circular]';
        seen.add(item);
      }
      return item;
    }, 2) ?? String(value);
  } catch {
    return '[Unserializable value]';
  }
};

export class Playground {
  constructor(root, lesson) {
    this.root = root;
    this.lesson = lesson;
    this.consoleMessages = [];
    this.activeTab = 'html';
    this.diagnostics = [];
    const draft = loadProgress().drafts[lesson.id];
    this.code = draft ? { html:draft.html, css:draft.css, js:draft.js } : structuredClone(lesson.starter);
    this.previewListener = event => this.receivePreview(event);
    window.addEventListener('message', this.previewListener);
    this.render();
  }

  receivePreview(event) {
    if (!event.data || event.data.source !== 'webfoundry-preview') return;
    const iframe = this.root.querySelector('iframe');
    if (!iframe || event.source !== iframe.contentWindow) return;
    if (event.data.type === 'console') {
      this.appendConsole(event.data.level, event.data.args);
    }
  }

  appendConsole(level, args) {
    const host = this.root.querySelector('.console-output');
    if (!host) return;
    if (host.querySelector('.console-empty')) host.innerHTML = '';
    if (this.consoleMessages.length >= 100) return;
    this.consoleMessages.push({level,args});
    const row = document.createElement('div');
    row.className = `console-row ${level}`;
    const label = level === 'error' ? 'Error' : level === 'warn' ? 'Warning' : level === 'info' ? 'Info' : 'Log';
    row.innerHTML = `<span>${label}</span><pre></pre>`;
    row.querySelector('pre').textContent = args.map(value => typeof value === 'string' ? value : safeString(value)).join(' ');
    host.appendChild(row);
  }

  render() {
    this.root.innerHTML = `
      <div class="workspace">
        <div class="workspace-toolbar">
          <div class="editor-tabs" role="tablist" aria-label="Code language">
            ${['html','css','js'].map(tab => `<button role="tab" aria-selected="${tab === this.activeTab}" data-tab="${tab}" class="${tab === this.activeTab ? 'active' : ''}">${tab.toUpperCase()}</button>`).join('')}
          </div>
          <div class="workspace-actions">
            <button class="icon-button" id="reset-code" type="button" title="Reset code">↺ <span>Reset</span></button>
            <button class="button run" id="run-code" type="button">▶ Run</button>
          </div>
        </div>
        <div class="workspace-grid">
          <div class="editor-pane"><div id="code-editor" aria-label="${this.activeTab} code editor"></div></div>
          <div class="output-pane">
            <div class="output-tabs" role="tablist">
              <button class="active" data-output="preview" role="tab" aria-selected="true">Preview</button>
              <button data-output="console" role="tab" aria-selected="false">Console</button>
              <button data-output="diagnostics" role="tab" aria-selected="false">Diagnostics</button>
            </div>
            <div class="output-panel" id="preview-panel"><iframe title="Lesson preview" sandbox="allow-scripts"></iframe></div>
            <div class="output-panel dark-panel" id="console-panel" hidden><div class="console-toolbar"><span>Output</span><button id="clear-console" type="button">Clear</button></div><div class="console-output" aria-live="polite"><div class="console-empty">Run your code to see console output</div></div></div>
            <div class="output-panel" id="diagnostics-panel" hidden><div class="diagnostics-output" aria-live="polite"><p>No problems detected.</p></div></div>
          </div>
        </div>
        <div class="check-bar"><button class="button check" id="check-exercise" type="button">Check Exercise</button><div id="exercise-feedback" role="status" aria-live="polite"></div></div>
      </div>`;

    this.createEditor();
    this.bind();
    this.run();
  }

  createEditor() {
    const host = this.root.querySelector('#code-editor');
    host.innerHTML = '';
    const language = this.activeTab === 'html' ? html() : this.activeTab === 'css' ? css() : javascript();
    this.editor = new EditorView({
      doc: this.code[this.activeTab],
      extensions: [
        basicSetup,
        language,
        lintGutter(),
        EditorView.updateListener.of(update => {
          if (!update.docChanged) return;
          this.code[this.activeTab] = update.state.doc.toString();
          saveDraft(this.lesson.id, this.code);
          clearTimeout(this.debounce);
          this.debounce = setTimeout(() => this.diagnose(), 650);
        }),
        EditorView.theme({
          '&': { height: '100%', backgroundColor: '#102131', color: '#eaf1f5' },
          '.cm-content': { caretColor: '#55d6be', padding: '12px 0' },
          '.cm-gutters': { backgroundColor: '#102131', color: '#7f96a3', border: 'none' },
          '&.cm-focused': { outline: '2px solid #55d6be' },
        }),
      ],
      parent: host,
    });
  }

  bind() {
    this.root.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => {
      this.activeTab = button.dataset.tab;
      this.render();
    }));
    this.root.querySelectorAll('[data-output]').forEach(button => button.addEventListener('click', () => this.showOutput(button.dataset.output)));
    this.root.querySelector('#run-code').addEventListener('click', () => this.run());
    this.root.querySelector('#check-exercise').addEventListener('click', () => this.check());
    this.root.querySelector('#clear-console').addEventListener('click', () => this.clearConsole());
    this.root.querySelector('#reset-code').addEventListener('click', () => {
      if (confirm('Reset this lesson to its starter code? Your progress will not change.')) {
        this.code = structuredClone(this.lesson.starter);
        saveDraft(this.lesson.id, this.code);
        this.render();
      }
    });
    this.keyHandler = event => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        this.run();
      }
    };
    window.addEventListener('keydown', this.keyHandler);
  }

  showOutput(name) {
    this.root.querySelectorAll('[data-output]').forEach(b => {
      const active = b.dataset.output === name;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    ['preview','console','diagnostics'].forEach(key => {
      this.root.querySelector(`#${key}-panel`).hidden = key !== name;
    });
  }

  clearConsole() {
    this.consoleMessages = [];
    this.root.querySelector('.console-output').innerHTML = '<div class="console-empty">Console cleared. Run again to see output.</div>';
  }

  run() {
    this.consoleMessages = [];
    const output = this.root.querySelector('.console-output');
    output.innerHTML = '<div class="console-empty">Running this preview…</div>';
    const iframe = this.root.querySelector('iframe');
    iframe.srcdoc = this.buildSrcdoc();
  }

  buildSrcdoc() {
    const capture = `
      (function(){
        const send=(level,args)=>{
          parent.postMessage({source:'webfoundry-preview',type:'console',level,args:args.map(v=>{try{return typeof v==='object'?JSON.stringify(v):String(v)}catch(e){return '[Unserializable]'}})},'*');
        };
        ['log','info','warn','error'].forEach(level=>{const original=console[level].bind(console);console[level]=(...args)=>{send(level,args);original(...args)}});
        window.addEventListener('error',e=>send('error',[e.message+' (line '+e.lineno+', column '+e.colno+')']));
        window.addEventListener('unhandledrejection',e=>send('error',['Unhandled promise rejection: '+String(e.reason)]));
      })();`;
    return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: https: http:;"><style>${this.code.css}</style></head><body>${this.code.html}<script>${capture}\n${this.code.js}<\/script></body></html>`;
  }

  diagnose() {
    const issues = [];
    if (this.activeTab === 'js') {
      try { parse(this.code.js || '', { ecmaVersion:'latest' }); }
      catch (error) {
        const loc = error.loc || {};
        issues.push({ severity:'error', message:'JavaScript expected another token. Check the highlighted line for a missing bracket, quote, or comma.', location:loc.line ? `Line ${loc.line}, column ${loc.column + 1}`:'Current code' });
      }
    }
    if (this.activeTab === 'html') {
      const openP = (this.code.html.match(/<p(?:\s|>)/gi) || []).length;
      const closeP = (this.code.html.match(/<\/p>/gi) || []).length;
      if (openP > closeP) issues.push({severity:'error',message:'Your paragraph appears to be missing its closing </p> tag.',location:'HTML'});
      if (/img(?![^>]*\balt=)/i.test(this.code.html)) issues.push({severity:'warning',message:'This image needs an alt attribute so it can be understood without sight.',location:'HTML'});
    }
    if (this.activeTab === 'css' && /[^;\s}]\s*[^:{]+:\s*[^;}]*;/.test(this.code.css) === false && this.code.css.includes(':')) {
      // No-op; keep CSS diagnostics lightweight and beginner-friendly.
    }
    this.diagnostics = issues;
    const host = this.root.querySelector('.diagnostics-output');
    host.innerHTML = issues.length ? issues.map(i => `<div class="diagnostic ${i.severity}"><strong>${i.severity === 'error' ? 'Error' : 'Warning'}</strong><p>${i.message}</p><small>${i.location}</small></div>`).join('') : '<p>No problems detected.</p>';
  }

  check() {
    const results = this.lesson.checks.map(check => this.runCheck(check));
    const passed = results.filter(r => r.passed).length;
    const feedback = this.root.querySelector('#exercise-feedback');
    feedback.className = passed === results.length ? 'success' : 'partial';
    feedback.innerHTML = `<div><strong>${passed === results.length ? '✓ All requirements passed' : `${passed} of ${results.length} requirements passed`}</strong><ul>${results.map(r => `<li class="${r.passed?'passed':'failed'}">${r.passed?'✓':'○'} ${r.passed?r.message:r.next}</li>`).join('')}</ul></div>`;
    if (passed === results.length) {
      const completed = completeLesson(this.lesson, loadProgress());
      window.dispatchEvent(new CustomEvent('webfoundry:complete',{detail:{lesson:this.lesson,awarded:completed.awarded}}));
      feedback.insertAdjacentHTML('beforeend', `<a class="button primary" href="#/lesson/${this.nextLessonId()}">Continue to next lesson →</a>`);
      if (completed.awarded) feedback.insertAdjacentHTML('beforeend', `<span class="xp-earned">+${this.lesson.type === 'capstone' ? 50 : 20} XP earned</span>`);
    }
  }

  runCheck(check) {
    const dom = new DOMParser().parseFromString(this.code.html, 'text/html');
    let passed = false;
    if (check.type === 'dom') {
      const element = dom.querySelector(check.selector);
      if (check.requirement === 'exists') passed = Boolean(element);
      if (check.requirement === 'text') passed = Boolean(element?.textContent.trim());
      if (check.requirement === 'attr') passed = Boolean(element?.getAttribute(check.attribute)?.trim());
    } else if (check.type === 'css') {
      passed = this.checkCss(check);
    } else if (check.type === 'javascript') {
      passed = new RegExp(check.pattern).test(this.code.js);
    }
    return { passed, message: check.message, next: check.message };
  }

  checkCss(check) {
    if (check.selector === '@media') return /@media\s*\([^)]*max-width/.test(this.code.css);
    if (check.selector === '@media .panel') return /@media[\s\S]*\.panel[\s\S]*padding\s*:/i.test(this.code.css);
    if (check.selector === '*' ) return /padding\s*:/i.test(this.code.css);
    if (check.selector === 'services') return new RegExp(`${check.property}\\s*:`,'i').test(this.code.css);
    return new RegExp(`${check.selector.replace('.','\\\\.')}\\s*\\{[^}]*${check.property}\\s*:`, 'i').test(this.code.css);
  }

  nextLessonId() {
    const list = lessons.filter(item => item.courseId === this.lesson.courseId).sort((a,b) => a.order-b.order);
    const index = list.findIndex(item => item.id === this.lesson.id);
    return list[index + 1]?.id || this.lesson.id;
  }
}
