import type { StudentProfile } from '../types';

/** A fictional student. */
export const STUDENT: StudentProfile = {
  name: 'Nadia Hossain',
  age: 16,
  grade: 'Grade 10',
  school: 'Riverside Secondary School',
  skills: [
    { name: 'HTML', topic: 'web', level: 'intermediate' },
    { name: 'CSS', topic: 'web', level: 'beginner' },
    { name: 'JavaScript', topic: 'web', level: 'beginner' },
    { name: 'Sketching', topic: 'design', level: 'intermediate' },
    { name: 'Spreadsheets', topic: 'data', level: 'beginner' },
  ],
  interests: ['web', 'design'],
  goal: 'Publish a personal portfolio website with three real projects before the summer break.',
  weeklyHours: 6,
};

/** Step ids of the starting plan. They are looked up in STEP_POOL. */
export const STARTING_PLAN_IDS: readonly string[] = ['web-flexbox', 'web-js-basics', 'design-wireframe'];
