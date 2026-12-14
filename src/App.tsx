import { useEffect, useReducer, useRef, type FormEvent } from 'react';
import { AddOnsStep } from './components/AddOnsStep/AddOnsStep';
import { PersonalInfoStep } from './components/PersonalInfoStep/PersonalInfoStep';
import { PlanStep } from './components/PlanStep/PlanStep';
import { StepHeader } from './components/StepHeader/StepHeader';
import { StepList } from './components/StepList/StepList';
import { SummaryStep } from './components/SummaryStep/SummaryStep';
import { ThankYou } from './components/ThankYou/ThankYou';
import { formReducer, initialState, stepErrors, type Step } from './form/reducer';
import './App.scss';

const HEADERS: Record<Exclude<Step, 5>, { title: string; description: string }> = {
  1: {
    title: 'Personal info',
    description: 'Please provide your name, email address, and phone number.',
  },
  2: {
    title: 'Select your plan',
    description: 'You have the option of monthly or yearly billing.',
  },
  3: { title: 'Pick add-ons', description: 'Add-ons help enhance your gaming experience.' },
  4: { title: 'Finishing up', description: 'Double-check everything looks OK before confirming.' },
};

export function App() {
  const [state, dispatch] = useReducer(formReducer, initialState);
  const errors = state.showErrors ? stepErrors(state) : {};
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const shownStep = useRef(state.step);
  const focusError = useRef(false);

  // A new step replaces the content under the focus: move it to the new heading (not on load)
  useEffect(() => {
    if (shownStep.current === state.step) return;
    shownStep.current = state.step;
    heading.current?.focus();
  }, [state.step]);

  // After a refused Next, the first field with an error takes the focus and reads its message
  useEffect(() => {
    if (!focusError.current) return;
    focusError.current = false;
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid]')?.focus();
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    focusError.current = Object.keys(stepErrors(state)).length > 0;
    dispatch({ type: 'next' });
  }

  const { step } = state;

  return (
    <div className="page">
      <main className="card">
        <StepList current={step} />

        {step === 5 ? (
          <div className="card__content card__content--done">
            <ThankYou headingRef={heading} />
          </div>
        ) : (
          <form
            className="card__content"
            ref={form}
            onSubmit={handleSubmit}
            noValidate
            aria-labelledby="step-title"
          >
            <div className="card__step">
              <StepHeader {...HEADERS[step]} headingRef={heading} />
              {step === 1 && (
                <PersonalInfoStep
                  info={state.info}
                  errors={errors}
                  onChange={(field, value) => dispatch({ type: 'changeInfo', field, value })}
                />
              )}
              {step === 2 && (
                <PlanStep
                  plan={state.plan}
                  billing={state.billing}
                  error={errors.plan}
                  onSelect={(plan) => dispatch({ type: 'selectPlan', plan })}
                  onBillingChange={(billing) => dispatch({ type: 'setBilling', billing })}
                />
              )}
              {step === 3 && (
                <AddOnsStep
                  addOns={state.addOns}
                  billing={state.billing}
                  onToggle={(addOn) => dispatch({ type: 'toggleAddOn', addOn })}
                />
              )}
              {step === 4 && state.plan && (
                <SummaryStep
                  plan={state.plan}
                  billing={state.billing}
                  addOns={state.addOns}
                  onChangePlan={() => dispatch({ type: 'changePlan' })}
                />
              )}
            </div>

            <div className="card__actions">
              {step > 1 && (
                <button
                  className="button button--back"
                  type="button"
                  onClick={() => dispatch({ type: 'back' })}
                >
                  Go Back
                </button>
              )}
              <button
                className={`button ${step === 4 ? 'button--confirm' : 'button--next'}`}
                type="submit"
              >
                {step === 4 ? 'Confirm' : 'Next Step'}
              </button>
            </div>
          </form>
        )}
      </main>

      <footer className="attribution">
        <p>
          Challenge by <a href="https://www.frontendmentor.io?ref=challenge">Frontend Mentor</a>.
          Coded by <a href="https://github.com/Avi-E-Koenig">Avi Koenig</a>.
        </p>
      </footer>
    </div>
  );
}
