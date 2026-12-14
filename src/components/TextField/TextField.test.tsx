import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TextField } from './TextField';

describe('TextField', () => {
  it('labels the input and passes each change up', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TextField label="Name" value="" onChange={onChange} />);

    await user.type(screen.getByLabelText('Name'), 'V');
    expect(onChange).toHaveBeenCalledWith('V');
  });

  it('is valid and undescribed without an error', () => {
    render(<TextField label="Name" value="" onChange={vi.fn()} />);
    const input = screen.getByLabelText('Name');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).not.toHaveAccessibleDescription();
  });

  it('marks the input invalid and describes it with the error', () => {
    render(<TextField label="Name" value="" error="This field is required" onChange={vi.fn()} />);
    const input = screen.getByLabelText('Name');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('This field is required');
  });
});
