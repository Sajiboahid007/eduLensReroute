import { useState } from 'react';
import { sumHours } from '../lib/updatePlan';
import type { PlanState } from '../hooks/planReducer';
import { NAV_SECTIONS, type SectionId } from '../lib/sections';

interface SidebarProps {
  state: PlanState;
  activeSection: SectionId | null;
  onNavigate: (id: SectionId) => void;
}

export function Sidebar({ state, activeSection, onNavigate }: SidebarProps) {
  const { profile, plan, result, pinnedIds, skippedIds } = state;
  /** Phones only: shows progress and stats under the menu bar. Always shown on wide screens. */
  const [menuOpen, setMenuOpen] = useState(false);
  const usedHours = sumHours(plan);
  const percent = Math.min(100, Math.round((usedHours / profile.weeklyHours) * 100));
  const overBudget = usedHours > profile.weeklyHours;
  const initials = profile.name
    .split(' ')
    .map((part) => part[0])
    .join('');

  const flow = [
    { label: 'Starting plan', done: true, hint: '' },
    {
      label: 'Life update',
      done: result !== null,
      hint: 'Pick what happened, write a note or change your hours, then press \u201cUpdate my plan\u201d.',
    },
    { label: 'Updated plan', done: result !== null, hint: 'Read what changed and why each step changed.' },
    {
      label: 'Keep or skip',
      done: pinnedIds.length > 0 || skippedIds.length > 0,
      hint: 'Pin the steps you want to keep. Skip one to get another suggestion.',
    },
  ];
  const currentIndex = flow.findIndex((item) => !item.done);

  return (
    <aside
      onKeyDown={(event) => {
        if (event.key === 'Escape') setMenuOpen(false);
      }}
      className="sticky top-0 z-30 bg-slate-900 text-slate-300 shadow-lg lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:overflow-y-auto lg:shadow-none"
    >
      {/* Brand */}
      <div className="flex items-center gap-3 px-4 py-2.5 sm:px-5 lg:py-6">
        <span
          aria-hidden="true"
          className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-400 font-bold text-white"
        >
          E
        </span>
        <div className="min-w-0">
          <p className="font-bold text-white">EduLens</p>
          <p className="hidden text-xs text-slate-400 sm:block">Plans that explain themselves</p>
        </div>

        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="sidebar-details"
          onClick={() => setMenuOpen((open) => !open)}
          className="ml-auto flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 lg:hidden"
        >
          <span className="text-xs text-slate-400">
            {usedHours}/{profile.weeklyHours} h
          </span>
          <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
            {menuOpen ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
          </svg>
          {menuOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {/* Student */}
      <div className="mx-5 hidden items-center gap-3 rounded-xl bg-slate-800 p-3 lg:flex">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-indigo-500/20 text-sm font-semibold text-indigo-200">
          {initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-white">{profile.name}</p>
          <p className="truncate text-xs text-slate-400">{profile.grade}</p>
        </div>
      </div>

      {/* Navigation */}
      <nav aria-label="Sections" className="px-4 pb-2 sm:px-5 lg:mt-6 lg:pb-0">
        <ul className="flex flex-wrap gap-1 lg:flex-col">
          {NAV_SECTIONS.map((section) => {
            const active = section.id === activeSection;
            return (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  aria-current={active ? 'location' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    setMenuOpen(false);
                    onNavigate(section.id);
                  }}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-2 py-2 text-sm sm:px-3 ${
                    active ? 'bg-indigo-500 font-medium text-white' : 'hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`hidden size-1.5 rounded-full sm:inline-block ${active ? 'bg-white' : 'bg-slate-600'}`}
                  />
                  {section.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Progress and stats: a drop-down panel on phones, always visible on wide screens */}
      <div
        id="sidebar-details"
        className={`${menuOpen ? 'block' : 'hidden'} absolute inset-x-0 top-full max-h-[70svh] overflow-y-auto border-t border-slate-800 bg-slate-900 pb-5 shadow-xl lg:static lg:block lg:max-h-none lg:overflow-visible lg:border-0 lg:pb-0 lg:shadow-none`}
      >
        {/* Flow progress */}
        <section className="mt-4 px-4 sm:px-5 lg:mt-6">
          <h2 className="mb-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">Your progress</h2>
          <ol className="space-y-3">
            {flow.map((item, index) => {
              const current = index === currentIndex;
              return (
                <li key={item.label} className="flex items-start gap-3 text-sm" aria-current={current ? 'step' : undefined}>
                  <span
                    className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                      item.done
                        ? 'bg-emerald-500 text-slate-900'
                        : current
                          ? 'bg-indigo-500 text-white ring-4 ring-indigo-500/25'
                          : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {item.done ? '\u2713' : index + 1}
                  </span>
                  <span className={`pt-0.5 ${item.done || current ? 'text-white' : 'text-slate-500'}`}>
                    {item.label}
                    {item.done && <span className="sr-only"> (done)</span>}
                    {current && <span className="mt-1 block text-xs leading-snug text-indigo-200">{item.hint}</span>}
                  </span>
                </li>
              );
            })}
          </ol>
          {currentIndex === -1 && (
            <p className="mt-3 rounded-lg bg-slate-800 p-3 text-xs leading-snug text-slate-300">
              All done. Report another change any time, or reset to start again.
            </p>
          )}
        </section>

        {/* Stats */}
        <section className="mt-6 px-4 sm:px-5 lg:mt-8">
          <h2 className="mb-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">This week</h2>
          <div className="rounded-xl bg-slate-800 p-3">
            <div className="flex items-baseline justify-between text-sm">
              <span>Study time</span>
              <span className={overBudget ? 'font-semibold text-amber-300' : 'font-semibold text-white'}>
                {usedHours} / {profile.weeklyHours} h
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Weekly hours used"
              aria-valuemin={0}
              aria-valuemax={profile.weeklyHours}
              aria-valuenow={usedHours}
              className="mt-2 h-2 overflow-hidden rounded-full bg-slate-700"
            >
              <div
                className={`h-full rounded-full ${overBudget ? 'bg-amber-400' : 'bg-emerald-400'}`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
          <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
            <Stat label="Steps" value={plan.length} />
            <Stat label="Pinned" value={pinnedIds.length} />
            <Stat label="Skipped" value={skippedIds.length} />
          </dl>
        </section>
      </div>

      <p className="mt-auto hidden px-5 py-6 text-xs text-slate-500 lg:block">
        Fictional student and mock data. No account needed.
      </p>
    </aside>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-slate-800 p-2">
      <dd className="text-lg font-semibold text-white">{value}</dd>
      <dt className="text-xs text-slate-400">{label}</dt>
    </div>
  );
}
