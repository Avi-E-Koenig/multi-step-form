import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PlanStep } from './PlanStep';

function setup(props: Partial<Parameters<typeof PlanStep>[0]> = {}) {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  const onBillingChange = vi.fn();
  render(
    <PlanStep
      plan={null}
      billing="monthly"
      onSelect={onSelect}
      onBillingChange={onBillingChange}
      {...props}
    />,
  );
  return { user, onSelect, onBillingChange };
}

describe('PlanStep', () => {
  it('checks the selected plan only', () => {
    setup({ plan: 'advanced' });
    expect(screen.getByRole('radio', { name: 'Advanced' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Arcade' })).not.toBeChecked();
  });

  it('reports the plan the user picks', async () => {
    const { user, onSelect } = setup();
    await user.click(screen.getByRole('radio', { name: 'Pro' }));
    expect(onSelect).toHaveBeenCalledWith('pro');
  });

  it('reports the billing from the switch', async () => {
    const { user, onBillingChange } = setup();
    await user.click(screen.getByRole('switch', { name: 'Yearly billing' }));
    expect(onBillingChange).toHaveBeenCalledWith('yearly');
  });

  it('reports monthly when the switch is turned off', async () => {
    const { user, onBillingChange } = setup({ billing: 'yearly' });
    await user.click(screen.getByRole('switch', { name: 'Yearly billing' }));
    expect(onBillingChange).toHaveBeenCalledWith('monthly');
  });

  it('describes each plan with its error when there is one', () => {
    setup({ error: 'Please select a plan' });
    expect(screen.getByRole('radio', { name: 'Arcade' })).toHaveAccessibleDescription(
      '$9/mo Please select a plan',
    );
  });

  it('announces the error as soon as it appears', () => {
    setup({ error: 'Please select a plan' });
    expect(screen.getByRole('alert')).toHaveTextContent('Please select a plan');
  });

  it('shows the free months only for yearly billing', () => {
    setup({ billing: 'yearly' });
    expect(screen.getAllByText('2 months free')).toHaveLength(3);
  });
});
