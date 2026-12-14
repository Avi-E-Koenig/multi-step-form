// All the form's state and every way it can change. Pure, so it's tested without React.
import { ADD_ONS, type AddOnId, type Billing, type PlanId } from './pricing';
import { validateInfo, type Info, type InfoErrors } from './validation';

/** 1 Your info, 2 Select plan, 3 Add-ons, 4 Summary, 5 Thank you. */
export type Step = 1 | 2 | 3 | 4 | 5;

export type FormState = {
  step: Step;
  info: Info;
  plan: PlanId | null;
  billing: Billing;
  addOns: AddOnId[];
  /** True once Next was pressed on an incomplete step; errors then update as the user types. */
  showErrors: boolean;
};

export type FormAction =
  | { type: 'changeInfo'; field: keyof Info; value: string }
  | { type: 'selectPlan'; plan: PlanId }
  | { type: 'setBilling'; billing: Billing }
  | { type: 'toggleAddOn'; addOn: AddOnId }
  | { type: 'next' }
  | { type: 'back' }
  | { type: 'changePlan' };

export type StepErrors = InfoErrors & { plan?: string };

export const initialState: FormState = {
  step: 1,
  info: { name: '', email: '', phone: '' },
  plan: null,
  billing: 'monthly',
  addOns: [],
  showErrors: false,
};

/** What stops the current step from moving on. Empty when it can. */
export function stepErrors(state: FormState): StepErrors {
  if (state.step === 1) return validateInfo(state.info);
  if (state.step === 2 && !state.plan) return { plan: 'Please select a plan' };
  return {};
}

export function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'changeInfo':
      return { ...state, info: { ...state.info, [action.field]: action.value } };

    case 'selectPlan':
      return { ...state, plan: action.plan };

    case 'setBilling':
      return { ...state, billing: action.billing };

    case 'toggleAddOn': {
      const chosen = state.addOns.includes(action.addOn)
        ? state.addOns.filter((id) => id !== action.addOn)
        : [...state.addOns, action.addOn];
      // catalogue order, so the summary lists them as the add-ons step does
      const addOns = ADD_ONS.map(({ id }) => id).filter((id) => chosen.includes(id));
      return { ...state, addOns };
    }

    case 'next':
      if (state.step === 5) return state;
      if (Object.keys(stepErrors(state)).length > 0) return { ...state, showErrors: true };
      return { ...state, step: (state.step + 1) as Step, showErrors: false };

    case 'back':
      if (state.step === 1 || state.step === 5) return state;
      return { ...state, step: (state.step - 1) as Step, showErrors: false };

    case 'changePlan':
      if (state.step !== 4) return state;
      return { ...state, step: 2 };
  }
}
