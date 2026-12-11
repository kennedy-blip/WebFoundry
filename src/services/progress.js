const KEY = 'webfoundry.progress.v1';

const defaults = () => ({
  completed: {},
  drafts: {},
  xp: 0,
  recentLesson: null,
  streak: { count: 0, date: null },
  badges: [],
});

export function loadProgress() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY));
    return value && typeof value === 'object'
      ? { ...defaults(), ...value, completed: value.completed || {}, drafts: value.drafts || {} }
      : defaults();
  } catch {
    return defaults();
  }
}

export function saveProgress(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function resetProgress() {
  saveProgress(defaults());
  return defaults();
}

export function completeLesson(lesson, state) {
  if (state.completed[lesson.id]) return { state, awarded: false };
  const next = structuredClone(state);
  next.completed[lesson.id] = new Date().toISOString();
  next.recentLesson = lesson.id;
  next.xp += lesson.type === 'capstone' ? 50 : 20;

  const courseDone = Object.keys(next.completed).filter(id => id.startsWith(`${lesson.courseId}-`)).length;
  const badgeMap = {
    'html-1': 'First Steps',
  };
  const badges = new Set(next.badges);
  if (Object.keys(next.completed).length >= 1) badges.add('First Steps');
  if (courseDone >= totalByCourse) {
    badges.add({ html: 'HTML Explorer', css: 'Stylist', js: 'Problem Solver' }[lesson.courseId]);
  }
  if (lesson.type === 'capstone') badges.add('Builder');
  next.badges = [...badges].filter(Boolean);

  const today = new Date().toISOString().slice(0, 10);
  if (next.streak.date !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    next.streak = { count: next.streak.date === yesterday ? next.streak.count + 1 : 1, date: today };
  }
  saveProgress(next);
  return { state: next, awarded: true };
}

export function saveDraft(lessonId, code) {
  const state = loadProgress();
  state.drafts[lessonId] = code;
  saveProgress(state);
  return state;
}
