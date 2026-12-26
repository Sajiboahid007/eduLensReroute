import { STEP_POOL } from '../data/steps';
import { STARTING_PLAN_IDS, STUDENT } from '../data/student';
import type { PlanResult, Step, StudentProfile } from '../types';

export interface PlanState {
  profile: StudentProfile;
  plan: Step[];
  /** The last update's result; null while the starting plan is shown. */
  result: PlanResult | null;
  /** What the student reported last, shown in the summary. */
  lastUpdate: string | null;
  pinnedIds: string[];
  skippedIds: string[];
  status: 'idle' | 'updating';
  /** Goes up after every finished update, so the form can reset itself. */
  version: number;
}

export type PlanAction =
  | { type: 'UPDATE_STARTED' }
  | { type: 'UPDATE_FINISHED'; profile: StudentProfile; result: PlanResult; label: string; skippedIds: string[] }
  | { type: 'PIN_TOGGLED'; id: string }
  | { type: 'RESET' };

export function createInitialState(): PlanState {
  const plan = STARTING_PLAN_IDS.flatMap((id) => STEP_POOL.filter((step) => step.id === id));
  return {
    profile: STUDENT,
    plan,
    result: null,
    lastUpdate: null,
    pinnedIds: [],
    skippedIds: [],
    status: 'idle',
    version: 0,
  };
}

export function planReducer(state: PlanState, action: PlanAction): PlanState {
  switch (action.type) {
    case 'UPDATE_STARTED':
      return { ...state, status: 'updating' };
    case 'UPDATE_FINISHED':
      return {
        ...state,
        profile: action.profile,
        plan: action.result.plan,
        result: action.result,
        lastUpdate: action.label,
        skippedIds: action.skippedIds,
        status: 'idle',
        version: state.version + 1,
      };
    case 'PIN_TOGGLED':
      return {
        ...state,
        pinnedIds: state.pinnedIds.includes(action.id)
          ? state.pinnedIds.filter((id) => id !== action.id)
          : [...state.pinnedIds, action.id],
      };
    case 'RESET':
      return { ...createInitialState(), version: state.version + 1 };
  }
}
