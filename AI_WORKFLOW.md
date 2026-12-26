<!--
  DRAFT. Rewrite this in your own words before submitting.
  Replace every [YOUR WORDS: ...] note, cut anything that is not true for you,
  then delete this comment.
-->

# How I used AI on this project

I used Claude Code as a coding assistant in my terminal. I set up the project and wrote the data model myself. Then I used AI to build most of the plan logic and the UI, while I decided what to build, checked each result, and changed direction when something did not fit the brief.

## 1. Who did what

| Part | Who | Why |
|---|---|---|
| Analysing the brief into a checklist (`PROJECT_ANALYSIS.md`, private) | AI draft, my decisions | Turned a long brief into a checklist I could test against. |
| Project setup: Vite, React, TypeScript, Tailwind, oxlint | Me | |
| Types (`types.ts`): `Step`, `LifeUpdate`, `PlanChange` and others | Me | I made `reason` required on every changed step, so the type system blocks a silent change. |
| Mock data: the student, 24 steps, 4 scenarios, topics and keywords | Me | |
| Note parsing (`lib/parseNote.ts`) | Me | Simple keyword matching. No paid AI API is needed. |
| Plan rules (`lib/updatePlan.ts`) | AI wrote it from rules I listed; I tested it | Pinned steps stay, skipped steps never come back, keep what still fits, explain every change. |
| State, hook and loading delay (`hooks/`) | AI | |
| UI components, before/after view, edge cases | AI | |
| Sidebar, section highlight, mobile menu bar | My idea and design direction; AI wrote the code | |
| 24 extra steps in other subjects (business, biology, music, writing) | AI, at my request | |
| README | AI draft, reviewed by me | |

Roughly: I wrote about a quarter of the code (setup, types, data, parsing). AI wrote the rest. Every product decision and every change of direction was mine.

[YOUR WORDS: why you split the work like this. For example: you wanted to own the data model, because everything else depends on it, and to spend your time on design decisions and checking.]

## 2. Real prompts I used

Copied as I typed them:

1. > check the .md file how much complete and what are nt complete compltete the projects

   I asked AI to compare the project against my checklist and finish what was missing. It reported which items were done and which were not, then built the plan rules, state and components.

2. > add sidebar for better look and grab the hiring team attentions

   I wanted the page to look like a finished product, not a form. The sidebar shows progress through the four stages of the brief's flow and how many weekly hours the plan uses.

3. > when click the side bar tab in page must show this is the part you click for

   After trying the sidebar, I noticed that clicking a link scrolled the page but did not show where you landed. Now the section glows briefly and keeps an outline.

4. > in phone view add meno bar and keep this for easy access

   I found this by checking the phone layout myself. On a phone the links scrolled away, so the bar now stays at the top, with a menu for progress and hours.

## 3. Where I changed or rejected what AI did

- **Separate pages: I asked, then kept one page.** I asked whether each section could be its own page. The AI pointed out that the brief asks for one interactive page, and that the student needs to see the update and the result together. I agreed and kept one page, with sidebar links that scroll to each section.
- **Several students: I added them, then removed them.** I asked for students from other backgrounds and AI added three more, with a picker. When I checked the brief again it asks for one student, and the picker added clutter. So I removed the extra students and kept only the extra subjects, because Nadia's typed notes can still use them.
- **Step level was too high.** When testing, AI noticed its first version matched steps to the student's *highest* skill in a topic. Skipping "JavaScript basics" then suggested "Publish a site", which is too advanced. It changed this to the *average* skill level. [YOUR WORDS: if you checked or tested this yourself, say so.]
- **Guidance added after review.** After using the page, I felt a new user would not know what to do. I asked for a short how-to, example notes and a "what to do next" hint.

[YOUR WORDS: add anything else you changed, rejected or rewrote by hand.]

## 4. How I checked the AI's work

- Ran `npm run build` (strict TypeScript, no `any`) and `npm run lint` after every change.
- Ran every scenario through the plan rules with a test script and read each result and reason.
- Checked the layout at 375px and 320px, before and after an update, and the desktop layout after the sidebar changes.
- [YOUR WORDS: tested on your own phone?]

## 5. What would break or feel slow first with thousands of students

- **Pins and skips are lost on refresh.** Everything lives in React state. Real students need their plan saved to an account or a database.
- **Typed notes are understood by keyword matching.** "I quit robotics" still matches robotics. With many real students, wrong matches would become common. A language model would read notes better, but then the app has to check its output against the real step list.
- **The update is a fake 0.7-second delay.** A real API could take 5 seconds or fail. There is no error state or retry yet, and the student would be stuck on "Updating your plan…".
- **The step pool is a file in the code.** Adding steps needs a developer and a redeploy. Teachers or content staff would need a way to manage it.
- **Trust in reasons.** Today every reason comes from fixed rules, so it is always true. If an AI wrote the reasons, the app would need a way to check them, such as letting students report a wrong reason.

## 6. What I would build next

1. **Save the plan**, with pins and skips, in local storage first, then to an account.
2. **An error state with retry** for the update, so a slow or failed request never leaves the student stuck.
3. **Undo the last update**, because the before/after data is already kept in each `PlanChange`.

[YOUR WORDS: pick the 2-3 you believe in most, and say why in a sentence each.]
