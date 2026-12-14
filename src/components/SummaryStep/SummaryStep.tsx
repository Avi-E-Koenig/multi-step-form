import {
  findAddOn,
  findPlan,
  formatPrice,
  priceFor,
  totalFor,
  type AddOnId,
  type Billing,
  type PlanId,
} from '../../form/pricing';
import './SummaryStep.scss';

type Props = {
  plan: PlanId;
  billing: Billing;
  addOns: readonly AddOnId[];
  onChangePlan: () => void;
};

export function SummaryStep({ plan, billing, addOns, onChangePlan }: Props) {
  const { name, monthly } = findPlan(plan);
  const yearly = billing === 'yearly';

  return (
    <div className="summary">
      <div className="summary__box">
        <div className="summary__plan">
          <div>
            <p className="summary__plan-name">
              {name} ({yearly ? 'Yearly' : 'Monthly'})
            </p>
            <button className="summary__change" type="button" onClick={onChangePlan}>
              Change <span className="visually-hidden">plan</span>
            </button>
          </div>
          <p className="summary__plan-price">{formatPrice(priceFor(monthly, billing), billing)}</p>
        </div>

        {addOns.length > 0 && (
          <ul className="summary__add-ons" aria-label="Add-ons">
            {addOns.map((id) => {
              const addOn = findAddOn(id);
              return (
                <li key={id} className="summary__add-on">
                  <span>{addOn.name}</span>
                  <span className="summary__add-on-price">
                    {formatPrice(priceFor(addOn.monthly, billing), billing, { plus: true })}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <p className="summary__total">
        <span>Total (per {yearly ? 'year' : 'month'})</span>
        <strong className="summary__total-price">
          {formatPrice(totalFor(plan, addOns, billing), billing, { plus: true })}
        </strong>
      </p>
    </div>
  );
}
