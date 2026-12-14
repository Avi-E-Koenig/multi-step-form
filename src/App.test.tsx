// Integration tests: the whole form, real reducer and components, nothing mocked.
import { render, screen, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { App } from './App';

function setup() {
  const user = userEvent.setup();
  render(<App />);
  return user;
}

const next = (user: UserEvent) => user.click(screen.getByRole('button', { name: 'Next Step' }));
const back = (user: UserEvent) => user.click(screen.getByRole('button', { name: 'Go Back' }));

async function fillInfo(user: UserEvent) {
  await user.type(screen.getByLabelText('Name'), 'Vanessa Mint');
  await user.type(screen.getByLabelText('Email Address'), 'vanessa@email.com');
  await user.type(screen.getByLabelText('Phone Number'), '+1 234 567 890');
}

async function toPlanStep(user: UserEvent) {
  await fillInfo(user);
  await next(user);
}

async function toSummary(user: UserEvent, { yearly = false } = {}) {
  await toPlanStep(user);
  await user.click(screen.getByRole('radio', { name: 'Arcade' }));
  if (yearly) await user.click(screen.getByRole('switch', { name: 'Yearly billing' }));
  await next(user);
  await user.click(screen.getByRole('checkbox', { name: 'Online service' }));
  await user.click(screen.getByRole('checkbox', { name: 'Larger storage' }));
  await next(user);
}

function currentStep() {
  const steps = within(screen.getByRole('list', { name: 'Steps' })).getAllByRole('listitem');
  return steps.findIndex((step) => step.getAttribute('aria-current') === 'step') + 1;
}

describe('the step list', () => {
  it('shows the four steps and marks the current one', () => {
    setup();
    const steps = within(screen.getByRole('list', { name: 'Steps' })).getAllByRole('listitem');
    expect(steps.map((step) => step.textContent)).toEqual([
      '1Step 1Your info',
      '2Step 2Select plan',
      '3Step 3Add-ons',
      '4Step 4Summary',
    ]);
    expect(currentStep()).toBe(1);
  });

  it('follows the user through the form', async () => {
    const user = setup();
    await toPlanStep(user);
    expect(currentStep()).toBe(2);
  });
});

describe('step 1: personal info', () => {
  it('starts with the personal info form and no errors', () => {
    setup();
    expect(screen.getByRole('heading', { level: 1, name: 'Personal info' })).toBeInTheDocument();
    expect(screen.queryByText('This field is required')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Go Back' })).not.toBeInTheDocument();
  });

  it('shows an error on every empty field, and stays, when Next is pressed', async () => {
    const user = setup();
    await next(user);

    for (const label of ['Name', 'Email Address', 'Phone Number']) {
      const field = screen.getByLabelText(label);
      expect(field).toHaveAttribute('aria-invalid', 'true');
      expect(field).toHaveAccessibleDescription('This field is required');
    }
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Personal info');
  });

  it('moves the focus to the first field with an error', async () => {
    const user = setup();
    await user.type(screen.getByLabelText('Name'), 'Vanessa');
    await next(user);
    expect(screen.getByLabelText('Email Address')).toHaveFocus();
  });

  it('reports a badly formatted email and phone number', async () => {
    const user = setup();
    await user.type(screen.getByLabelText('Name'), 'Vanessa');
    await user.type(screen.getByLabelText('Email Address'), 'vanessamint@');
    await user.type(screen.getByLabelText('Phone Number'), '12');
    await next(user);

    expect(screen.getByLabelText('Email Address')).toHaveAccessibleDescription(
      'Enter a valid email address',
    );
    expect(screen.getByLabelText('Phone Number')).toHaveAccessibleDescription(
      'Enter 7 to 15 digits (spaces and a leading + are fine)',
    );
  });

  it.each([
    ['Name', 'V'],
    ['Email Address', 'v@e.co'],
    ['Phone Number', '1234567'],
  ])(
    'clears the %s error as soon as the field is fixed, and only that one',
    async (label, value) => {
      const user = setup();
      await next(user);
      await user.type(screen.getByLabelText(label), value);

      for (const other of ['Name', 'Email Address', 'Phone Number']) {
        const field = screen.getByLabelText(other);
        if (other === label) {
          expect(field).not.toHaveAttribute('aria-invalid', 'true');
          expect(field).not.toHaveAccessibleDescription();
        } else {
          expect(field).toHaveAttribute('aria-invalid', 'true');
        }
      }
    },
  );

  it('does not show errors while the user types before pressing Next', async () => {
    const user = setup();
    await user.type(screen.getByLabelText('Email Address'), 'vanessamint@');
    expect(screen.queryByText('Enter a valid email address')).not.toBeInTheDocument();
  });

  it('moves on with Enter as well as with the button', async () => {
    const user = setup();
    await fillInfo(user);
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Select your plan');
  });

  it('moves to the plan step, focusing its heading', async () => {
    const user = setup();
    await toPlanStep(user);
    expect(screen.getByRole('heading', { level: 1, name: 'Select your plan' })).toHaveFocus();
  });
});

describe('step 2: select plan', () => {
  it('shows the three plans with monthly prices and nothing selected', async () => {
    const user = setup();
    await toPlanStep(user);
    for (const [name, price] of [
      ['Arcade', '$9/mo'],
      ['Advanced', '$12/mo'],
      ['Pro', '$15/mo'],
    ]) {
      const plan = screen.getByRole('radio', { name });
      expect(plan).not.toBeChecked();
      expect(plan).toHaveAccessibleDescription(price);
    }
    expect(screen.getByRole('switch', { name: 'Yearly billing' })).not.toBeChecked();
  });

  it('shows an error, and stays, when no plan is selected', async () => {
    const user = setup();
    await toPlanStep(user);
    await next(user);

    expect(screen.getByText('Please select a plan')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Arcade' })).toHaveFocus();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Select your plan');
  });

  it('clears the error once a plan is selected', async () => {
    const user = setup();
    await toPlanStep(user);
    await next(user);
    await user.click(screen.getByRole('radio', { name: 'Pro' }));
    expect(screen.queryByText('Please select a plan')).not.toBeInTheDocument();
  });

  it('shows yearly prices and the free months when the switch is on', async () => {
    const user = setup();
    await toPlanStep(user);
    await user.click(screen.getByRole('switch', { name: 'Yearly billing' }));

    expect(screen.getByRole('switch', { name: 'Yearly billing' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Advanced' })).toHaveAccessibleDescription(
      '$120/yr 2 months free',
    );
  });

  it('lets the Monthly and Yearly words set the billing too', async () => {
    const user = setup();
    await toPlanStep(user);
    await user.click(screen.getByText('Yearly'));
    expect(screen.getByRole('switch', { name: 'Yearly billing' })).toBeChecked();
    await user.click(screen.getByText('Monthly'));
    expect(screen.getByRole('switch', { name: 'Yearly billing' })).not.toBeChecked();
  });

  it('goes back to step 1 with the info still filled in', async () => {
    const user = setup();
    await toPlanStep(user);
    await back(user);

    expect(screen.getByRole('heading', { level: 1, name: 'Personal info' })).toHaveFocus();
    expect(screen.getByLabelText('Name')).toHaveValue('Vanessa Mint');
    expect(screen.getByLabelText('Email Address')).toHaveValue('vanessa@email.com');
    expect(screen.getByLabelText('Phone Number')).toHaveValue('+1 234 567 890');
  });
});

describe('step 3: add-ons', () => {
  async function toAddOns(user: UserEvent, { yearly = false } = {}) {
    await toPlanStep(user);
    await user.click(screen.getByRole('radio', { name: 'Advanced' }));
    if (yearly) await user.click(screen.getByRole('switch', { name: 'Yearly billing' }));
    await next(user);
  }

  it('shows the three add-ons, unchecked, priced for the billing', async () => {
    const user = setup();
    await toAddOns(user, { yearly: true });

    expect(screen.getByRole('heading', { level: 1, name: 'Pick add-ons' })).toHaveFocus();
    for (const [name, description] of [
      ['Online service', 'Access to multiplayer games +$10/yr'],
      ['Larger storage', 'Extra 1TB of cloud save +$20/yr'],
      ['Customizable profile', 'Custom theme on your profile +$20/yr'],
    ]) {
      const addOn = screen.getByRole('checkbox', { name });
      expect(addOn).not.toBeChecked();
      expect(addOn).toHaveAccessibleDescription(description);
    }
  });

  it('moves on without any add-on', async () => {
    const user = setup();
    await toAddOns(user);
    await next(user);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Finishing up');
  });

  it('keeps the plan and billing after going back', async () => {
    const user = setup();
    await toAddOns(user, { yearly: true });
    await back(user);

    expect(screen.getByRole('radio', { name: 'Advanced' })).toBeChecked();
    expect(screen.getByRole('switch', { name: 'Yearly billing' })).toBeChecked();
  });
});

describe('step 4: summary', () => {
  it('lists the plan, the add-ons and the monthly total', async () => {
    const user = setup();
    await toSummary(user);

    expect(screen.getByRole('heading', { level: 1, name: 'Finishing up' })).toHaveFocus();
    expect(screen.getByText('Arcade (Monthly)')).toBeInTheDocument();
    expect(screen.getByText('$9/mo')).toBeInTheDocument();
    const addOns = within(screen.getByRole('list', { name: 'Add-ons' })).getAllByRole('listitem');
    expect(addOns.map((item) => item.textContent)).toEqual([
      'Online service+$1/mo',
      'Larger storage+$2/mo',
    ]);
    expect(screen.getByText('Total (per month)').parentElement).toHaveTextContent('+$12/mo');
  });

  it('uses yearly prices and wording for yearly billing', async () => {
    const user = setup();
    await toSummary(user, { yearly: true });

    expect(screen.getByText('Arcade (Yearly)')).toBeInTheDocument();
    expect(screen.getByText('$90/yr')).toBeInTheDocument();
    const addOns = within(screen.getByRole('list', { name: 'Add-ons' })).getAllByRole('listitem');
    expect(addOns.map((item) => item.textContent)).toEqual([
      'Online service+$10/yr',
      'Larger storage+$20/yr',
    ]);
    expect(screen.getByText('Total (per year)').parentElement).toHaveTextContent('+$120/yr');
  });

  it('has no add-on list when none was picked', async () => {
    const user = setup();
    await toPlanStep(user);
    await user.click(screen.getByRole('radio', { name: 'Pro' }));
    await next(user);
    await next(user);

    expect(screen.queryByRole('list', { name: 'Add-ons' })).not.toBeInTheDocument();
    expect(screen.getByText('Total (per month)').parentElement).toHaveTextContent('+$15/mo');
  });

  it('goes back to the plan step with Change, and the new plan shows in the summary', async () => {
    const user = setup();
    await toSummary(user);
    await user.click(screen.getByRole('button', { name: 'Change plan' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Select your plan' })).toHaveFocus();
    await user.click(screen.getByRole('radio', { name: 'Pro' }));
    await next(user);
    await next(user);
    expect(screen.getByText('Pro (Monthly)')).toBeInTheDocument();
    expect(screen.getByText('Total (per month)').parentElement).toHaveTextContent('+$18/mo');
  });

  it('confirms the order and thanks the user', async () => {
    const user = setup();
    await toSummary(user);
    await user.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Thank you!' })).toHaveFocus();
    expect(screen.getByText(/thanks for confirming your subscription/i)).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(currentStep()).toBe(4);
  });
});
