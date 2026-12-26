import { LEVEL_ORDER, TOPICS } from '../data/topics';
import type { LifeUpdate, PlanChange, PlanResult, Step, StudentProfile, Topic } from '../types';

/** Number of steps in a normal plan. */
const BASE_PLAN_SIZE = 3;
/** From this many weekly hours the plan gets one extra step. */
const EXTRA_STEP_HOURS = 10;
/** How many slots a new interest should fill, at most. */
const FOCUS_SLOTS = 2;

export interface PlanInput {
  current: readonly Step[];
  /** The profile after the life update: new hours and interests already applied. */
  profile: StudentProfile;
  /** The topic the student just reported an interest in, if any. */
  focusTopic?: Topic;
  pinnedIds: readonly string[];
  skippedIds: readonly string[];
  pool: readonly Step[];
}

type VacateCause = 'skipped' | 'hours' | 'focus';

interface Slot {
  previous?: Step;
  next?: Step;
  pinned: boolean;
  cause?: VacateCause;
  /** True when `next` was picked to serve the new interest. */
  forFocus: boolean;
}

function planSize(weeklyHours: number): number {
  return weeklyHours >= EXTRA_STEP_HOURS ? BASE_PLAN_SIZE + 1 : BASE_PLAN_SIZE;
}

export function topicLabel(topic: Topic): string {
  return TOPICS[topic].label;
}

export function sumHours(steps: readonly Step[]): number {
  return steps.reduce((total, step) => total + step.hoursPerWeek, 0);
}

/** Applies a life update to the profile: new weekly hours, and the new interest added. */
export function applyLifeUpdate(profile: StudentProfile, update: LifeUpdate): StudentProfile {
  const interests =
    update.topic !== undefined && !profile.interests.includes(update.topic)
      ? [...profile.interests, update.topic]
      : profile.interests;
  return { ...profile, weeklyHours: update.weeklyHours, interests };
}

/**
 * Builds the updated plan and explains every change.
 *
 * Rules:
 * 1. Pinned steps always stay.
 * 2. Skipped steps are never suggested again.
 * 3. A step that still fits the hours is kept, unless room is needed for a new interest.
 * 4. Open slots are filled with steps that match the student's interests, level and hours.
 * 5. Every step that is replaced, added or removed gets a one-line reason.
 */
export function updatePlan(input: PlanInput): PlanResult {
  const { current, profile, focusTopic, pool } = input;
  const pinned = new Set(input.pinnedIds);
  const skipped = new Set(input.skippedIds);
  const budget = profile.weeklyHours;
  const warnings: string[] = [];

  const pinnedSteps = current.filter((step) => pinned.has(step.id));
  const slotCount = Math.max(planSize(budget), pinnedSteps.length);
  let used = sumHours(pinnedSteps);
  let filled = pinnedSteps.length;

  if (used > budget) {
    warnings.push(
      `Your pinned steps need ${used} hours a week, more than the ${budget} you have. Unpin one to make room.`,
    );
  }

  // 1-3: decide which current steps stay.
  const slots: Slot[] = current.map((step) => {
    const isPinned = pinned.has(step.id);
    return { previous: step, next: isPinned ? step : undefined, pinned: isPinned, forFocus: false };
  });
  for (const slot of slots) {
    if (slot.pinned || slot.previous === undefined) continue;
    const step = slot.previous;
    if (skipped.has(step.id)) {
      slot.cause = 'skipped';
    } else if (filled >= slotCount || used + step.hoursPerWeek > budget) {
      slot.cause = 'hours';
    } else {
      slot.next = step;
      used += step.hoursPerWeek;
      filled += 1;
    }
  }
  while (slots.length < slotCount) {
    slots.push({ pinned: false, forFocus: false });
  }

  // Make room for a new interest by freeing the lowest-priority steps of other topics.
  let focusNeeded = 0;
  if (focusTopic !== undefined) {
    const have = slots.filter((slot) => slot.next?.topic === focusTopic).length;
    focusNeeded = Math.max(0, Math.min(FOCUS_SLOTS, slotCount - pinnedSteps.length) - have);
    for (let i = slots.length - 1; i >= 0 && slotCount - filled < focusNeeded; i -= 1) {
      const slot = slots[i];
      if (slot.pinned || slot.next === undefined || slot.next.topic === focusTopic) continue;
      used -= slot.next.hoursPerWeek;
      filled -= 1;
      slot.next = undefined;
      slot.cause = 'focus';
    }
  }

  // 4: fill the open slots.
  const exclude = new Set<string>([...skipped, ...current.map((step) => step.id)]);
  const openSlots = slots.filter((slot) => slot.next === undefined);
  let focusFilled = 0;
  openSlots.forEach((slot, index) => {
    if (filled >= slotCount) return;
    const remaining = budget - used;
    const slotsAfter = Math.min(slotCount - filled - 1, openSlots.length - index - 1);
    const generalTopics = unique([slot.previous?.topic, ...profile.interests]);
    const wantFocus = focusTopic !== undefined && focusFilled < focusNeeded;

    const choice =
      (wantFocus ? pickStep(pool, profile, [focusTopic], remaining, slotsAfter, exclude) : undefined) ??
      pickStep(pool, profile, generalTopics, remaining, slotsAfter, exclude);
    if (choice === undefined) return;

    slot.next = choice;
    slot.forFocus = choice.topic === focusTopic;
    if (slot.forFocus) focusFilled += 1;
    used += choice.hoursPerWeek;
    filled += 1;
    exclude.add(choice.id);
  });

  // 5: explain.
  const changes = slots.flatMap((slot): PlanChange[] => describe(slot, budget, focusTopic));
  const plan = slots.flatMap((slot) => (slot.next ? [slot.next] : []));

  const changed = changes.some((change) => change.kind !== 'kept');
  const allPinned = current.length > 0 && current.every((step) => pinned.has(step.id));
  if (focusTopic !== undefined && !plan.some((step) => step.topic === focusTopic) && !allPinned) {
    warnings.push(
      `No ${topicLabel(focusTopic)} step fits right now. Try more weekly hours or unpin a step.`,
    );
  }

  return {
    plan,
    changes,
    outcome: changed ? 'changed' : allPinned ? 'all-pinned' : 'unchanged',
    warnings,
  };
}

function describe(slot: Slot, budget: number, focusTopic: Topic | undefined): PlanChange[] {
  const { previous, next } = slot;
  const focus = focusTopic !== undefined ? topicLabel(focusTopic) : '';

  if (next !== undefined && previous?.id === next.id) {
    return [
      {
        kind: 'kept',
        step: next,
        pinned: slot.pinned,
        reason: slot.pinned ? 'Pinned by you, so it stays.' : `Still fits your ${budget} hours a week.`,
      },
    ];
  }

  if (next !== undefined && previous !== undefined) {
    let reason: string;
    if (slot.cause === 'skipped') {
      reason = `You skipped \u201c${previous.title}\u201d, so here is another ${topicLabel(next.topic)} step.`;
    } else if (slot.cause === 'hours') {
      reason = slot.forFocus
        ? `Matches your new interest in ${focus} and fits your ${budget} hours a week.`
        : `The old step needed ${previous.hoursPerWeek} h, which no longer fits your ${budget} hours a week.`;
    } else {
      reason = `Matches your new interest in ${focus}.`;
    }
    return [{ kind: 'replaced', step: next, previous, reason }];
  }

  if (next !== undefined) {
    const reason = slot.forFocus
      ? `Added for your new interest in ${focus}.`
      : `Added because your ${budget} hours a week leave room for one more step.`;
    return [{ kind: 'added', step: next, reason }];
  }

  if (previous !== undefined) {
    let reason: string;
    if (slot.cause === 'skipped') {
      reason = `You skipped it, and no other step fits your ${budget} hours a week.`;
    } else if (slot.cause === 'focus') {
      reason = `Removed to make room for ${focus}.`;
    } else {
      reason = `Removed because your ${budget} hours a week have no room left for it.`;
    }
    return [{ kind: 'removed', previous, reason }];
  }

  return [];
}

/** Picks the best step for one slot, leaving at least an hour for each slot after it when possible. */
function pickStep(
  pool: readonly Step[],
  profile: StudentProfile,
  topics: readonly Topic[],
  maxHours: number,
  slotsAfter: number,
  exclude: ReadonlySet<string>,
): Step | undefined {
  const candidates = pool.filter(
    (step) => !exclude.has(step.id) && step.hoursPerWeek <= maxHours && topics.includes(step.topic),
  );
  const roomy = candidates.filter((step) => step.hoursPerWeek <= maxHours - slotsAfter);
  const list = roomy.length > 0 ? roomy : candidates;

  return [...list].sort(
    (a, b) =>
      topics.indexOf(a.topic) - topics.indexOf(b.topic) || levelRank(a, profile) - levelRank(b, profile),
  )[0];
}

/** 0 is the best fit: the student's average level in that topic, then one level up. */
function levelRank(step: Step, profile: StudentProfile): number {
  const levels = profile.skills.filter((skill) => skill.topic === step.topic).map((skill) => LEVEL_ORDER[skill.level]);
  const target = levels.length > 0 ? Math.floor(levels.reduce((a, b) => a + b, 0) / levels.length) : 0;
  const diff = LEVEL_ORDER[step.level] - target;
  if (diff === 0) return 0;
  if (diff === 1) return 1;
  if (diff === -1) return 2;
  return 3;
}

function unique(topics: readonly (Topic | undefined)[]): Topic[] {
  return [...new Set(topics.filter((topic): topic is Topic => topic !== undefined))];
}
