export type Topic = 'web' | 'robotics' | 'data' | 'design' | 'business' | 'biology' | 'music' | 'writing';

export type Level = 'beginner' | 'intermediate' | 'advanced';

export interface TopicInfo {
  id: Topic;
  label: string;
  /** Words in a typed note that point to this topic. */
  keywords: readonly string[];
}

export interface Skill {
  name: string;
  topic: Topic;
  level: Level;
}

export interface StudentProfile {
  name: string;
  age: number;
  grade: string;
  school: string;
  skills: readonly Skill[];
  interests: readonly Topic[];
  goal: string;
  weeklyHours: number;
}

export interface Step {
  id: string;
  title: string;
  topic: Topic;
  level: Level;
  hoursPerWeek: number;
  description: string;
  /** What the student can show when the step is done. */
  outcome: string;
}

export interface Scenario {
  id: string;
  label: string;
  description: string;
  icon: string;
  topic?: Topic;
  weeklyHours?: number;
}

/** What the student told us. Built from a scenario button, a typed note, or both. */
export interface LifeUpdate {
  label: string;
  topic?: Topic;
  weeklyHours: number;
}

/**
 * One slot of the updated plan, compared to the slot before.
 * `reason` is required whenever something changed, so no step can change silently.
 */
export type PlanChange =
  | { kind: 'kept'; step: Step; pinned: boolean; reason?: string }
  | { kind: 'added'; step: Step; reason: string }
  | { kind: 'replaced'; step: Step; previous: Step; reason: string }
  | { kind: 'removed'; previous: Step; reason: string };

export type UpdateOutcome = 'changed' | 'unchanged' | 'all-pinned';

export interface PlanResult {
  plan: Step[];
  changes: PlanChange[];
  outcome: UpdateOutcome;
  warnings: string[];
}

export type NoteMatch =
  | { kind: 'empty' }
  | { kind: 'matched'; topic?: Topic; weeklyHours?: number }
  | { kind: 'unknown' };
