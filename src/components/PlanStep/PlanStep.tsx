import { useId } from 'react';
import { PLANS, formatPrice, priceFor, type Billing, type PlanId } from '../../form/pricing';
import advancedIcon from '../../assets/icon-advanced.svg';
import arcadeIcon from '../../assets/icon-arcade.svg';
import proIcon from '../../assets/icon-pro.svg';
import './PlanStep.scss';

// imported, so Vite inlines them and they show with the step instead of a moment later
const ICONS: Record<PlanId, string> = { arcade: arcadeIcon, advanced: advancedIcon, pro: proIcon };

type Props = {
  plan: PlanId | null;
  billing: Billing;
  error?: string;
  onSelect: (plan: PlanId) => void;
  onBillingChange: (billing: Billing) => void;
};

export function PlanStep({ plan, billing, error, onSelect, onBillingChange }: Props) {
  const id = useId();
  const errorId = `${id}-error`;
  const yearly = billing === 'yearly';

  return (
    <div className="plan-step">
      <fieldset className="plan-step__plans">
        <legend className="visually-hidden">Plan</legend>
        {error && (
          // role="alert": Orca reads the focused radio before its new description, so the error
          // is announced on its own as well
          <p className="plan-step__error" id={errorId} role="alert">
            {error}
          </p>
        )}
        {PLANS.map(({ id: planId, name, monthly }) => (
          <label key={planId} className="plan">
            <input
              className="plan__radio visually-hidden"
              type="radio"
              name="plan"
              value={planId}
              checked={plan === planId}
              onChange={() => onSelect(planId)}
              aria-labelledby={`${id}-${planId}-name`}
              aria-describedby={[
                `${id}-${planId}-price`,
                yearly && `${id}-${planId}-free`,
                error && errorId,
              ]
                .filter(Boolean)
                .join(' ')}
              data-invalid={error ? true : undefined}
            />
            <img className="plan__icon" src={ICONS[planId]} alt="" width="40" height="40" />
            <span className="plan__text">
              <span className="plan__name" id={`${id}-${planId}-name`}>
                {name}
              </span>
              <span className="plan__price" id={`${id}-${planId}-price`}>
                {formatPrice(priceFor(monthly, billing), billing)}
              </span>
              {yearly && (
                <span className="plan__free" id={`${id}-${planId}-free`}>
                  2 months free
                </span>
              )}
            </span>
          </label>
        ))}
      </fieldset>

      <div className="billing">
        {/* The words are a mouse shortcut; the switch is the control keyboards and screen readers use */}
        <span
          className="billing__option"
          aria-hidden="true"
          data-active={!yearly || undefined}
          onClick={() => onBillingChange('monthly')}
        >
          Monthly
        </span>
        <input
          className="billing__switch"
          type="checkbox"
          role="switch"
          aria-label="Yearly billing"
          checked={yearly}
          onChange={(event) => onBillingChange(event.target.checked ? 'yearly' : 'monthly')}
        />
        <span
          className="billing__option"
          aria-hidden="true"
          data-active={yearly || undefined}
          onClick={() => onBillingChange('yearly')}
        >
          Yearly
        </span>
      </div>
    </div>
  );
}
