// Checks for the "Your info" step. Pure, so the reducer and the tests share them.

export type Info = { name: string; email: string; phone: string };
export type InfoErrors = Partial<Record<keyof Info, string>>;

const REQUIRED = 'This field is required';
// something@something.something, no spaces
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// digits and spaces, with an optional leading +
const PHONE = /^\+?[\d ]+$/;

export function validateInfo(info: Info): InfoErrors {
  const errors: InfoErrors = {};
  const name = info.name.trim();
  const email = info.email.trim();
  const phone = info.phone.trim();

  if (!name) errors.name = REQUIRED;

  if (!email) errors.email = REQUIRED;
  else if (!EMAIL.test(email)) errors.email = 'Enter a valid email address';

  const digits = phone.replace(/\D/g, '').length;
  if (!phone) errors.phone = REQUIRED;
  else if (!PHONE.test(phone) || digits < 7 || digits > 15)
    errors.phone = 'Enter 7 to 15 digits (spaces and a leading + are fine)';

  return errors;
}
