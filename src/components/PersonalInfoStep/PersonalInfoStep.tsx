import type { Info, InfoErrors } from '../../form/validation';
import { TextField } from '../TextField/TextField';
import './PersonalInfoStep.scss';

type Props = {
  info: Info;
  errors: InfoErrors;
  onChange: (field: keyof Info, value: string) => void;
};

export function PersonalInfoStep({ info, errors, onChange }: Props) {
  return (
    <div className="personal-info">
      <TextField
        label="Name"
        name="name"
        autoComplete="name"
        placeholder="e.g. Stephen King"
        value={info.name}
        error={errors.name}
        onChange={(value) => onChange('name', value)}
      />
      <TextField
        label="Email Address"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="e.g. stephenking@lorem.com"
        value={info.email}
        error={errors.email}
        onChange={(value) => onChange('email', value)}
      />
      <TextField
        label="Phone Number"
        name="phone"
        type="tel"
        autoComplete="tel"
        placeholder="e.g. +1 234 567 890"
        value={info.phone}
        error={errors.phone}
        onChange={(value) => onChange('phone', value)}
      />
    </div>
  );
}
