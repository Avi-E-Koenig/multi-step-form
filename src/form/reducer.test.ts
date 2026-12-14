import { formReducer, initialState, stepErrors, type FormState } from './reducer';

const validInfo = { name: 'Vanessa Mint', email: 'vanessa@email.com', phone: '+1 234 567 890' };

function at(step: FormState['step'], changes: Partial<FormState> = {}): FormState {
  return { ...initialState, info: validInfo, plan: 'arcade', step, ...changes };
}

describe('initialState', () => {
  it('starts on step 1, empty, monthly, without a plan or add-ons', () => {
    expect(initialState).toEqual({
      step: 1,
      info: { name: '', email: '', phone: '' },
      plan: null,
      billing: 'monthly',
      addOns: [],
      showErrors: false,
    });
  });
});

describe('changeInfo', () => {
  it('updates one field and keeps the others', () => {
    const state = formReducer(at(1), {
      type: 'changeInfo',
      field: 'email',
      value: 'new@email.com',
    });
    expect(state.info).toEqual({ ...validInfo, email: 'new@email.com' });
  });
});

describe('next', () => {
  it('stays on step 1 and shows the errors when the info is invalid', () => {
    const state = formReducer(initialState, { type: 'next' });
    expect(state.step).toBe(1);
    expect(state.showErrors).toBe(true);
  });

  it('moves from step 1 to step 2 when the info is valid', () => {
    expect(formReducer(at(1), { type: 'next' }).step).toBe(2);
  });

  it('stays on step 2 and shows the error when no plan is selected', () => {
    const state = formReducer(at(2, { plan: null }), { type: 'next' });
    expect(state.step).toBe(2);
    expect(state.showErrors).toBe(true);
  });

  it('moves on through steps 2, 3 and 4 to the thank-you screen', () => {
    expect(formReducer(at(2), { type: 'next' }).step).toBe(3);
    expect(formReducer(at(3), { type: 'next' }).step).toBe(4);
    expect(formReducer(at(4), { type: 'next' }).step).toBe(5);
  });

  it('lets step 3 go on without any add-on', () => {
    expect(formReducer(at(3, { addOns: [] }), { type: 'next' }).step).toBe(4);
  });

  it('hides the errors again on the new step', () => {
    const state = formReducer(at(1, { showErrors: true }), { type: 'next' });
    expect(state).toMatchObject({ step: 2, showErrors: false });
  });

  it('does nothing on the thank-you screen', () => {
    const done = at(5);
    expect(formReducer(done, { type: 'next' })).toBe(done);
  });
});

describe('back', () => {
  it('goes one step back and keeps every selection', () => {
    const state = at(3, { billing: 'yearly', addOns: ['online'] });
    expect(formReducer(state, { type: 'back' })).toEqual({ ...state, step: 2 });
  });

  it('hides the errors of the step it leaves', () => {
    expect(formReducer(at(2, { plan: null, showErrors: true }), { type: 'back' })).toMatchObject({
      step: 1,
      showErrors: false,
    });
  });

  it('does nothing on step 1 or after confirming', () => {
    const first = at(1);
    const done = at(5);
    expect(formReducer(first, { type: 'back' })).toBe(first);
    expect(formReducer(done, { type: 'back' })).toBe(done);
  });
});

describe('changePlan', () => {
  it('jumps from the summary back to the plan step', () => {
    expect(formReducer(at(4), { type: 'changePlan' }).step).toBe(2);
  });

  it('does nothing outside the summary', () => {
    const state = at(3);
    expect(formReducer(state, { type: 'changePlan' })).toBe(state);
  });
});

describe('selectPlan', () => {
  it('selects a plan, replacing the previous one', () => {
    expect(formReducer(at(2), { type: 'selectPlan', plan: 'pro' }).plan).toBe('pro');
  });
});

describe('setBilling', () => {
  it('switches the billing and keeps the plan and add-ons', () => {
    const state = formReducer(at(2, { addOns: ['storage'] }), {
      type: 'setBilling',
      billing: 'yearly',
    });
    expect(state).toMatchObject({ billing: 'yearly', plan: 'arcade', addOns: ['storage'] });
  });
});

describe('toggleAddOn', () => {
  it('adds an add-on that is not chosen', () => {
    expect(formReducer(at(3), { type: 'toggleAddOn', addOn: 'online' }).addOns).toEqual(['online']);
  });

  it('removes an add-on that is chosen', () => {
    const state = at(3, { addOns: ['online', 'profile'] });
    expect(formReducer(state, { type: 'toggleAddOn', addOn: 'online' }).addOns).toEqual([
      'profile',
    ]);
  });

  it('keeps the catalogue order whatever the click order', () => {
    const state = at(3, { addOns: ['profile'] });
    expect(formReducer(state, { type: 'toggleAddOn', addOn: 'online' }).addOns).toEqual([
      'online',
      'profile',
    ]);
  });
});

describe('stepErrors', () => {
  it('reports the info errors on step 1', () => {
    expect(stepErrors(at(1, { info: { ...validInfo, name: '' } }))).toEqual({
      name: 'This field is required',
    });
  });

  it('reports a missing plan on step 2', () => {
    expect(stepErrors(at(2, { plan: null }))).toEqual({ plan: 'Please select a plan' });
  });

  it('reports nothing when the step is complete', () => {
    expect(stepErrors(at(1))).toEqual({});
    expect(stepErrors(at(2))).toEqual({});
    expect(stepErrors(at(3))).toEqual({});
    expect(stepErrors(at(4))).toEqual({});
  });

  it('only checks the current step', () => {
    expect(stepErrors(at(3, { plan: null, info: initialState.info }))).toEqual({});
  });
});
