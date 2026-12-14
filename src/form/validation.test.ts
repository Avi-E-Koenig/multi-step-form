import { validateInfo } from './validation';

const valid = { name: 'Vanessa Mint', email: 'vanessamint@email.com', phone: '+1 234 567 890' };

describe('validateInfo', () => {
  it('returns no errors for valid info', () => {
    expect(validateInfo(valid)).toEqual({});
  });

  it.each(['name', 'email', 'phone'] as const)('requires the %s', (field) => {
    expect(validateInfo({ ...valid, [field]: '' })).toEqual({
      [field]: 'This field is required',
    });
  });

  it('treats spaces alone as missing', () => {
    expect(validateInfo({ ...valid, name: '   ' })).toEqual({ name: 'This field is required' });
  });

  it('reports every missing field at once', () => {
    expect(Object.keys(validateInfo({ name: '', email: '', phone: '' }))).toEqual([
      'name',
      'email',
      'phone',
    ]);
  });

  it.each(['vanessamint@', 'vanessamint', '@email.com', 'vanessa mint@email.com', 'a@b'])(
    'rejects the badly formatted email %j',
    (email) => {
      expect(validateInfo({ ...valid, email })).toEqual({ email: 'Enter a valid email address' });
    },
  );

  it('accepts an email with spaces around it', () => {
    expect(validateInfo({ ...valid, email: ' a@b.co ' })).toEqual({});
  });

  it.each(['1234567', '+1 234 567 890', '123456789012345', '+44 20 7946 0958'])(
    'accepts the phone number %j',
    (phone) => {
      expect(validateInfo({ ...valid, phone })).toEqual({});
    },
  );

  it.each([
    ['too few digits', '123456'],
    ['too many digits', '1234567890123456'],
    ['letters', '123 abc 4567'],
    ['a plus sign inside', '12+34567890'],
    ['dashes', '123-456-7890'],
  ])('rejects a phone number with %s', (_, phone) => {
    expect(validateInfo({ ...valid, phone })).toEqual({
      phone: 'Enter 7 to 15 digits (spaces and a leading + are fine)',
    });
  });
});
