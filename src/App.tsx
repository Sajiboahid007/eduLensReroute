import { useState } from 'react';
import { LifeUpdateForm } from './components/LifeUpdateForm';
import { PlanView } from './components/PlanView';
import { ProfileCard } from './components/ProfileCard';
import { Sidebar } from './components/Sidebar';
import { usePlan } from './hooks/usePlan';
import { revealSection, scrollToPlanOnNarrowScreens, type SectionId } from './lib/sections';
import type { LifeUpdate } from './types';

export default function App() {
  const { state, applyUpdate, skipStep, togglePin, reset } = usePlan();
  const busy = state.status === 'updating';
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);

  function navigate(id: SectionId) {
    setActiveSection(id);
    revealSection(id);
  }

  function submitUpdate(update: LifeUpdate) {
    applyUpdate(update);
    scrollToPlanOnNarrowScreens();
  }

  return (
    <div className="min-h-svh bg-slate-100" data-active-section={activeSection ?? undefined}>
      <Sidebar
        state={state}
        activeSection={activeSection}
        onNavigate={navigate}
      />

      <div className="lg:pl-64">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Learning plan</h1>
            <p className="text-sm text-slate-500">Your plan changes when your life does, and tells you why.</p>
          </div>
        </header>

        <main className="mx-auto grid max-w-6xl gap-4 px-4 py-6 sm:px-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] xl:items-start">
          <div className="space-y-4">
            <ProfileCard profile={state.profile} />
            <LifeUpdateForm
              key={state.version}
              profile={state.profile}
              busy={busy}
              onSubmit={submitUpdate}
            />
          </div>
          <PlanView
            plan={state.plan}
            result={state.result}
            lastUpdate={state.lastUpdate}
            weeklyHours={state.profile.weeklyHours}
            pinnedIds={state.pinnedIds}
            busy={busy}
            onTogglePin={togglePin}
            onSkip={skipStep}
            onReset={reset}
          />
        </main>
      </div>
    </div>
  );
}
