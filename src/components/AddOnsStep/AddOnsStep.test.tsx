import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AddOnsStep } from './AddOnsStep';

describe('AddOnsStep', () => {
  it('checks the chosen add-ons only', () => {
    render(<AddOnsStep addOns={['storage']} billing="monthly" onToggle={vi.fn()} />);
    expect(screen.getByRole('checkbox', { name: 'Larger storage' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Online service' })).not.toBeChecked();
  });

  it('reports the add-on the user toggles', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(<AddOnsStep addOns={['storage']} billing="monthly" onToggle={onToggle} />);

    await user.click(screen.getByRole('checkbox', { name: 'Larger storage' }));
    expect(onToggle).toHaveBeenCalledWith('storage');
  });

  it('toggles from anywhere on the row', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(<AddOnsStep addOns={[]} billing="monthly" onToggle={onToggle} />);

    await user.click(screen.getByText('Custom theme on your profile'));
    expect(onToggle).toHaveBeenCalledWith('profile');
  });

  it('prices the add-ons for the billing', () => {
    render(<AddOnsStep addOns={[]} billing="monthly" onToggle={vi.fn()} />);
    expect(screen.getByRole('checkbox', { name: 'Online service' })).toHaveAccessibleDescription(
      'Access to multiplayer games +$1/mo',
    );
  });
});
