import type { Ref } from 'react';
import './StepHeader.scss';

type Props = {
  title: string;
  description: string;
  /** The App moves the focus here when the step changes. */
  headingRef: Ref<HTMLHeadingElement>;
};

export function StepHeader({ title, description, headingRef }: Props) {
  return (
    <header className="step-header">
      <h1 className="step-header__title" id="step-title" ref={headingRef} tabIndex={-1}>
        {title}
      </h1>
      <p className="step-header__description">{description}</p>
    </header>
  );
}
