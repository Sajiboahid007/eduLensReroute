import type { Scenario } from '../types';

export const SCENARIOS: readonly Scenario[] = [
  {
    id: 'robotics-club',
    label: 'Joined the robotics club',
    description: 'New interest in robotics, same amount of time.',
    icon: '🤖',
    topic: 'robotics',
  },
  {
    id: 'exam-season',
    label: 'Exam season is coming',
    description: 'Only 3 hours a week for the next month.',
    icon: '📚',
    weeklyHours: 3,
  },
  {
    id: 'data-curious',
    label: 'Got curious about data',
    description: 'Wants to explore charts and Python, with a bit more time.',
    icon: '📊',
    topic: 'data',
    weeklyHours: 8,
  },
  {
    id: 'summer-break',
    label: 'Summer break started',
    description: 'Much more free time: 12 hours a week.',
    icon: '☀️',
    weeklyHours: 12,
  },
];
