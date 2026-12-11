import { describe, it, expect } from 'vitest';
import { courses, lessons } from '../src/data/courses.js';

describe('curriculum data', () => {
  it('contains three complete course paths', () => {
    expect(courses).toHaveLength(3);
  });

  it('contains twelve lessons and three capstones', () => {
    expect(lessons.filter(l => l.type !== 'capstone')).toHaveLength(12);
    expect(lessons.filter(l => l.type === 'capstone')).toHaveLength(3);
  });

  it('every lesson has complete starter, solution, hints, and checks', () => {
    for (const lesson of lessons) {
      expect(lesson.starter.html).toBeTypeOf('string');
      expect(lesson.solution.html).toBeTypeOf('string');
      expect(lesson.hints.length).toBeGreaterThanOrEqual(2);
      expect(lesson.checks.length).toBeGreaterThanOrEqual(3);
    }
  });
});
