import { ADD_ONS, PLANS, formatPrice, priceFor, totalFor } from './pricing';

describe('priceFor', () => {
  it('keeps the monthly price for monthly billing', () => {
    expect(priceFor(9, 'monthly')).toBe(9);
  });

  it('charges ten months for a year (two months free)', () => {
    expect(priceFor(9, 'yearly')).toBe(90);
    expect(priceFor(15, 'yearly')).toBe(150);
  });
});

describe('formatPrice', () => {
  it('writes a monthly price', () => {
    expect(formatPrice(9, 'monthly')).toBe('$9/mo');
  });

  it('writes a yearly price', () => {
    expect(formatPrice(120, 'yearly')).toBe('$120/yr');
  });

  it('adds a plus sign when asked (add-ons and total)', () => {
    expect(formatPrice(2, 'monthly', { plus: true })).toBe('+$2/mo');
    expect(formatPrice(20, 'yearly', { plus: true })).toBe('+$20/yr');
  });
});

describe('the catalogue', () => {
  it('has the three plans of the design, in order', () => {
    expect(PLANS.map(({ name, monthly }) => [name, monthly])).toEqual([
      ['Arcade', 9],
      ['Advanced', 12],
      ['Pro', 15],
    ]);
  });

  it('has the three add-ons of the design, in order', () => {
    expect(ADD_ONS.map(({ name, monthly }) => [name, monthly])).toEqual([
      ['Online service', 1],
      ['Larger storage', 2],
      ['Customizable profile', 2],
    ]);
  });
});

describe('totalFor', () => {
  it('is the plan price when no add-on is chosen', () => {
    expect(totalFor('advanced', [], 'monthly')).toBe(12);
  });

  it('adds every chosen add-on (the design example: Arcade + online + storage)', () => {
    expect(totalFor('arcade', ['online', 'storage'], 'monthly')).toBe(12);
  });

  it('uses yearly prices for the plan and the add-ons', () => {
    expect(totalFor('arcade', ['online', 'storage'], 'yearly')).toBe(120);
    expect(totalFor('pro', ['online', 'storage', 'profile'], 'yearly')).toBe(200);
  });

  it('counts only the add-ons without a plan', () => {
    expect(totalFor(null, ['online'], 'monthly')).toBe(1);
    expect(totalFor(null, [], 'monthly')).toBe(0);
  });
});
