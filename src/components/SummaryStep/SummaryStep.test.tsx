import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SummaryStep } from './SummaryStep';

describe('SummaryStep', () => {
  it('asks to change the plan', async () => {
    const user = userEvent.setup();
    const onChangePlan = vi.fn();
    render(<SummaryStep plan="arcade" billing="monthly" addOns={[]} onChangePlan={onChangePlan} />);

    await user.click(screen.getByRole('button', { name: 'Change plan' }));
    expect(onChangePlan).toHaveBeenCalledOnce();
  });

  it('adds the plan and the add-ons into the total', () => {
    render(
      <SummaryStep
        plan="advanced"
        billing="yearly"
        addOns={['online', 'profile']}
        onChangePlan={vi.fn()}
      />,
    );
    expect(screen.getByText('Advanced (Yearly)')).toBeInTheDocument();
    expect(screen.getByText('+$10/yr')).toBeInTheDocument();
    expect(screen.getByText('+$20/yr')).toBeInTheDocument();
    expect(screen.getByText('Total (per year)').parentElement).toHaveTextContent('+$150/yr');
  });
});
