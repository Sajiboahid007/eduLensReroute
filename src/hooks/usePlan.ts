import { useEffect, useReducer, useRef } from 'react';
import { STEP_POOL } from '../data/steps';
import { applyLifeUpdate, updatePlan } from '../lib/updatePlan';
import type { LifeUpdate, Step } from '../types';
import { createInitialState, planReducer, type PlanAction } from './planReducer';

/** Simulated wait, so the loading state is visible as it would be with a real API. */
const UPDATE_DELAY_MS = 700;

type FinishedAction = Extract<PlanAction, { type: 'UPDATE_FINISHED' }>;

export function usePlan() {
  const [state, dispatch] = useReducer(planReducer, undefined, createInitialState);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function run(finished: FinishedAction) {
    if (state.status === 'updating') return;
    dispatch({ type: 'UPDATE_STARTED' });
    timer.current = window.setTimeout(() => dispatch(finished), UPDATE_DELAY_MS);
  }

  function applyUpdate(update: LifeUpdate) {
    const profile = applyLifeUpdate(state.profile, update);
    const result = updatePlan({
      current: state.plan,
      profile,
      focusTopic: update.topic,
      pinnedIds: state.pinnedIds,
      skippedIds: state.skippedIds,
      pool: STEP_POOL,
    });
    run({ type: 'UPDATE_FINISHED', profile, result, label: update.label, skippedIds: state.skippedIds });
  }

  function skipStep(step: Step) {
    const skippedIds = [...state.skippedIds, step.id];
    const result = updatePlan({
      current: state.plan,
      profile: state.profile,
      pinnedIds: state.pinnedIds,
      skippedIds,
      pool: STEP_POOL,
    });
    run({ type: 'UPDATE_FINISHED', profile: state.profile, result, label: `Skipped \u201c${step.title}\u201d`, skippedIds });
  }

  function togglePin(id: string) {
    dispatch({ type: 'PIN_TOGGLED', id });
  }

  function reset() {
    window.clearTimeout(timer.current);
    dispatch({ type: 'RESET' });
  }

  return { state, applyUpdate, skipStep, togglePin, reset };
}
