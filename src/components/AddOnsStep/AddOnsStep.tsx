import { useId } from 'react';
import { ADD_ONS, formatPrice, priceFor, type AddOnId, type Billing } from '../../form/pricing';
import './AddOnsStep.scss';

type Props = {
  addOns: readonly AddOnId[];
  billing: Billing;
  onToggle: (addOn: AddOnId) => void;
};

export function AddOnsStep({ addOns, billing, onToggle }: Props) {
  const id = useId();

  return (
    <fieldset className="add-ons">
      <legend className="visually-hidden">Add-ons</legend>
      {ADD_ONS.map(({ id: addOnId, name, description, monthly }) => (
        <label key={addOnId} className="add-on">
          <input
            className="add-on__checkbox"
            type="checkbox"
            checked={addOns.includes(addOnId)}
            onChange={() => onToggle(addOnId)}
            aria-labelledby={`${id}-${addOnId}-name`}
            aria-describedby={`${id}-${addOnId}-description ${id}-${addOnId}-price`}
          />
          <span className="add-on__text">
            <span className="add-on__name" id={`${id}-${addOnId}-name`}>
              {name}
            </span>
            <span className="add-on__description" id={`${id}-${addOnId}-description`}>
              {description}
            </span>
          </span>
          <span className="add-on__price" id={`${id}-${addOnId}-price`}>
            {formatPrice(priceFor(monthly, billing), billing, { plus: true })}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
