# EduLens: learning plan that explains itself

A one-page app where a fictional student, Nadia, reports a life change (a new interest, less or more study time) and sees her next learning steps update. Every change says what changed and why.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check and production build
```

## How to use

1. **Look at the starting plan.** On the right are Nadia's next 3 steps. Her skills, interests, goal and weekly hours are in the profile card.
2. **Report a life update.** In the *Life update* card, do one or more of these:
   - pick what happened (for example *Joined the robotics club*),
   - write a short note (for example *"I joined the school band"* or *"only 4 hours this month"*), or click an example under the box,
   - change the weekly study hours.
3. **Press "Update my plan".** The button stays disabled until something has changed.
4. **Read what changed.** Each step is labelled **New**, **Added**, **Kept** or **Removed**. A replaced step shows the old title crossed out, and every change has a one-line **Why**.
5. **Keep or skip.** Pin a step to keep it through every future update. Skip a step to get another suggestion, with a reason.
6. **Start again.** *Reset to the starting plan* clears every change, pin and skip.

The sidebar shows which of these stages you are on, with a hint for what to do next, and how many of your weekly hours the plan uses.

## How it works

Flow: **starting plan → life update → updated plan → keep (pin) or skip**.

- **Life update:** pick a scenario button, type a short note (for example "joined a Figma class, 8 hours"), and/or pick weekly hours. The note is read with simple keyword matching; the app shows what it understood before you submit.
- **Updated plan:** each step is labelled **New**, **Added**, **Kept** or **Removed**. A replaced step shows the old title crossed out, and every step has a one-line **Why**. A summary line ("2 steps changed, 1 kept") is announced to screen readers.
- **Student control:** pin a step to keep it through any update, or skip it to get another suggestion. Reset returns to the starting plan.

### Plan rules (`src/lib/updatePlan.ts`)

1. Pinned steps always stay, with a warning if they need more hours than are available.
2. Skipped steps are never suggested again until reset.
3. A step that still fits the weekly hours is kept; nothing changes without a reason.
4. A new interest gets up to 2 of the open slots, freeing the lowest-priority steps first.
5. Open slots are filled from the step pool by topic, the student's level in that topic, and remaining hours. 10+ hours a week adds a fourth step.

The rules are a pure function outside React, so they can be read and tested without the UI.

## Structure

```
src/
  types.ts               shared types (PlanChange requires a reason for every change)
  data/                  student, 48 steps across 8 topics, 4 scenarios
  lib/parseNote.ts       finds a topic and hours in a typed note
  lib/updatePlan.ts      plan rules and reasons
  hooks/planReducer.ts   state and actions
  hooks/usePlan.ts       actions and simulated loading delay
  components/            Sidebar, ProfileCard, LifeUpdateForm, ScenarioButtons, HoursPicker,
                         PlanView, StepCard, RemovedStepCard, Card
```

## Edge cases handled

- Nothing entered: the submit button is disabled with a hint.
- Note matches no topic or hours: says so and suggests the buttons; nothing is invented.
- Hours in a note outside 1-20: shown as an error.
- Note longer than 200 characters: blocked by a character limit with a counter.
- All steps pinned: plan stays, with an explanation.
- Update changes nothing: "Your plan still fits."
- Every step skipped: empty message with a reset button.
- Double clicks while loading: all controls are disabled during the update.

## Stack

Vite, React 19, TypeScript (strict), Tailwind CSS 4. Mock data only, no backend.

See `AI_WORKFLOW.md` for how AI tools were used.
