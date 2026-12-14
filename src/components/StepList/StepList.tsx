import type { Step } from '../../form/reducer';
import './StepList.scss';

const STEPS = ['Your info', 'Select plan', 'Add-ons', 'Summary'];

type Props = { current: Step };

/** Shows where the user is. Not navigation: the user's choice (Next, Go Back and Change move). */
export function StepList({ current }: Props) {
  // the thank-you screen still highlights the last step, as in the design
  const active = Math.min(current, STEPS.length);

  return (
    <ol className="step-list" aria-label="Steps">
      {STEPS.map((name, index) => {
        const number = index + 1;
        return (
          <li
            key={name}
            className="step-list__item"
            aria-current={number === active ? 'step' : undefined}
          >
            <span className="step-list__number" aria-hidden="true">
              {number}
            </span>
            <span className="step-list__text">
              <span className="step-list__label">Step {number}</span>
              <span className="step-list__name">{name}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
