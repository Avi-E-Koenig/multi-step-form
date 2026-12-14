# Frontend Mentor - Multi-step form solution

This is a solution to the [Multi-step form challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/multistep-form-YVAnSdqQBJ). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [Running it locally](#running-it-locally)
  - [Component breakdown](#component-breakdown)
  - [How it is tested](#how-it-is-tested)
  - [Where I changed the design](#where-i-changed-the-design)
  - [Decisions the brief left open](#decisions-the-brief-left-open)
  - [What tripped me up](#what-tripped-me-up)
  - [What I learned](#what-i-learned)
  - [Checks](#checks)
  - [Continued development](#continued-development)
  - [AI Collaboration](#ai-collaboration)
- [Author](#author)

## Overview

A four-step subscription form: personal info, a plan with monthly or yearly billing, optional add-ons, and a summary to confirm. It is the third project of Frontend Mentor's front-end testing path, so it adds Playwright end-to-end tests to the unit and integration tests.

### The challenge

Users should be able to:

- Complete each step of the sequence
- Go back to a previous step to update their selections
- See a summary of their selections on the final step and confirm their order
- View the optimal layout for the interface depending on their device's screen size
- See hover and focus states for all interactive elements on the page
- Receive form validation messages if:
  - A field has been missed
  - The email address is not formatted correctly
  - A step is submitted, but no selection has been made

### Screenshot

![The plan step at 1440px with yearly billing on: Advanced is selected, each plan shows its yearly price and "2 months free"](./screenshots/desktop.jpg)

<img src="./screenshots/mobile.jpg" alt="The summary on a 375px phone: Advanced (Monthly) at $12/mo, Online service at +$1/mo and a total of +$13/mo, with Go Back and Confirm in a bar at the bottom" width="375">

### Links

- Solution URL: [My solution on Frontend Mentor](https://www.frontendmentor.io/solutions/multi-step-form-in-react-test-first-with-vitest-and-playwright-LSigC_q-7E)
- Repository URL: [github.com/Avi-E-Koenig/multi-step-form](https://github.com/Avi-E-Koenig/multi-step-form)
- Live Site URL: [avi-e-koenig.github.io/multi-step-form](https://avi-e-koenig.github.io/multi-step-form/)

## My process

### Built with

- React 19 and TypeScript (strict), built with Vite
- Vitest, Testing Library, user-event and jsdom for unit and integration tests
- Playwright for end-to-end tests in Chromium, Firefox and WebKit
- Sass (SCSS): one stylesheet per component, BEM class names, design tokens as custom properties
- Native form controls: radios for the plans, checkboxes for the add-ons, a checkbox with `role="switch"` for the billing
- oxlint, Stylelint and Prettier
- Ubuntu, self-hosted
- GitHub Actions to test, build and deploy to GitHub Pages

### Running it locally

```bash
npm ci
npm run dev             # Vite dev server
npm run test:component  # Vitest: unit and integration tests
npx playwright install  # once, for the end-to-end tests
npm run test:e2e        # Playwright, starts the dev server itself
npm test                # both
npm run build           # tsc -b, then vite build into dist/
```

### Component breakdown

```text
App                    the form state (useReducer), focus after each step
├─ StepList            the four steps, aria-current="step" on the current one
├─ StepHeader          the step's heading and description
├─ PersonalInfoStep
│  └─ TextField ×3     label, input and its error
├─ PlanStep            plan radios and the billing switch
├─ AddOnsStep          add-on checkboxes
├─ SummaryStep         the order, its total and "Change"
└─ ThankYou
```

The logic is outside the components, in [`src/form`](./src/form):

- [`reducer.ts`](./src/form/reducer.ts): the state and every way it changes, including whether a step may move on
- [`validation.ts`](./src/form/validation.ts): the checks for name, email and phone
- [`pricing.ts`](./src/form/pricing.ts): the plans and add-ons, yearly prices, the total and how prices are written

**One form, one submit.** Every step lives inside one `<form>`, and Next Step is its submit button, so Enter works in any field. The reducer decides whether the step may move on. If it may not, it turns the errors on, and `App` moves the focus to the first field with an error. When the step changes, the focus goes to the new heading.

### How it is tested

There are 97 Vitest tests and 7 Playwright stories, each run in three browsers. I wrote the tests for each part before its code and watched them fail first.

| Kind                  | Count  | What they cover                                                                       |
| --------------------- | ------ | ------------------------------------------------------------------------------------- |
| Unit tests, logic     | 55     | The reducer, the validation and the pricing                                           |
| Unit tests, component | 16     | `TextField`, `PlanStep`, `AddOnsStep` and `SummaryStep`, with `vi.fn()` for callbacks |
| Integration tests     | 26     | `App` with all its real parts: every step, the errors, Go Back, Change and Confirm    |
| End-to-end tests      | 7 (×3) | User stories in a real browser, in Chromium, Firefox and WebKit                       |

**The end-to-end tests read as user stories**, as FM's article suggests: "I want to see a summary of my selections, so that I can confirm my order". Each one goes through the whole form. Besides the three from the article (summary, validation, changing the order), they cover Go Back keeping the info, ordering with the keyboard alone, and the buttons staying in reach on a phone.

**`StepList`, `StepHeader`, `PersonalInfoStep` and `ThankYou` have no unit tests.** They only display things or pass values on, and every integration test goes through them.

**The tests are tested too.** I broke the code on purpose in 23 places, such as twelve months for a year, a phone number with 6 digits, a missing focus call or an error shown before Next, and at least one test failed each time.

### Where I changed the design

Some of the design's colours are too faint to meet WCAG 2.2 AA, so I changed these and kept the rest:

| What                                       | Design                                       | Changed to                               |
| ------------------------------------------ | -------------------------------------------- | ---------------------------------------- |
| Grey text: descriptions, placeholders, /mo | `#9699aa`, 2.81:1                            | `#70727f`, 4.77:1                        |
| Error text                                 | `#ee374a`, 4.02:1                            | `#dd3345`, 4.53:1                        |
| Borders of fields, plans and add-ons       | `#d6d9e6`, 1.41:1                            | `#8e9099`, 3.18:1                        |
| "STEP 1" labels in the sidebar             | `#abbcff` on purple, 3.34:1                  | `#d3dcff`, 4.53:1                        |
| Confirm button on hover                    | `#928cff`, white text 2.83:1                 | `#6259ff`, white text 4.78:1             |
| Selected plan                              | 1px purple border, 1.94:1 against the others | 2px border, so colour isn't the only cue |

### Decisions the brief left open

- **Errors appear when you press Next Step**, not while you type. After that, each one disappears as soon as its field is fixed.
- **The phone number takes 7 to 15 digits**, spaces and a leading +.
- **No plan is selected at the start**, so "a step is submitted, but no selection has been made" can happen: Next Step without a plan shows "Please select a plan". Add-ons are optional.
- **The step list only shows where you are.** Next Step, Go Back and Change are the way to move, so you can't skip a step that has errors.
- **The thank-you screen keeps step 4 highlighted**, as in the design.

### What tripped me up

**The screen reader didn't read the plan error.** After Next Step without a plan, the focus goes to the first plan, which is described by the error. Every test passed, but Orca read "Arcade, radio button, $9/mo" without it: it reads the focused radio before its new description arrives. The error is now also `role="alert"`, so it is announced by itself.

**A smaller browser font switched to the desktop layout on a phone.** The breakpoint is in `em`, so with a 12px browser font it started at 480px, and the fixed 274px sidebar left the plans no room. The breakpoint now also needs 640px, and the sidebar shrinks with the card (`minmax(max-content, 274fr) minmax(0, 634fr)`, which is exactly 274px at the design's width).

**A space at the start of a `<span>` was dropped from the accessible description.** "$120/yr" and " 2 months free" became "$120/yr2 months free". Each part now has its own id in `aria-describedby`.

### What I learned

**End-to-end tests catch what jsdom can't see.** The phone test checks that Confirm stays in the viewport with every add-on chosen, which depends on real layout (the bar at the bottom is `position: sticky`).

**A reducer that refuses to move on keeps the rule in one place.** The components never decide whether a step is valid. The same `stepErrors` function decides in the reducer and tells `App` where to put the focus:

```ts
if (Object.keys(stepErrors(state)).length > 0) return { ...state, showErrors: true };
```

### Checks

- Comparison with the Figma frames for every step at 375px and 1440px.
- Everything with the keyboard alone in Chromium, Firefox and WebKit (also an end-to-end test).
- Widths from 320px to 1920px with a browser font of 12px, 16px, 20px and 32px, zoomed to 200% and 400%, and in landscape: no overflow.
- axe-core (WCAG 2.2 A/AA): no violations in every step, with the errors showing, at 375px and 1440px.
- A scripted run with the Orca screen reader through the whole form, errors included.

### Continued development

- Keep the form in `sessionStorage`, so a reload doesn't lose it.
- Send the order to an API and handle a failed request.

### AI Collaboration

I used [Claude Code](https://claude.com/claude-code) as a pair programmer:

- I chose Sass, the reducer, when errors appear, the phone rule, no default plan, a step list that only shows progress, and to bring the colours up to AA. Claude wrote the tests, then the code and styles, and drafted this README.
- Scripted checks compared the screens with the Figma frames, broke the code to test the tests, and ran the browser, axe-core and screen reader passes.

## Author

- Frontend Mentor - [@Avi-E-Koenig](https://www.frontendmentor.io/profile/Avi-E-Koenig)
- GitHub - [@Avi-E-Koenig](https://github.com/Avi-E-Koenig)
