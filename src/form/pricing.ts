// The plans and add-ons on offer, and how their prices are worked out and written.

export type Billing = 'monthly' | 'yearly';

export const PLANS = [
  { id: 'arcade', name: 'Arcade', monthly: 9, icon: 'icon-arcade.svg' },
  { id: 'advanced', name: 'Advanced', monthly: 12, icon: 'icon-advanced.svg' },
  { id: 'pro', name: 'Pro', monthly: 15, icon: 'icon-pro.svg' },
] as const;

export const ADD_ONS = [
  { id: 'online', name: 'Online service', description: 'Access to multiplayer games', monthly: 1 },
  { id: 'storage', name: 'Larger storage', description: 'Extra 1TB of cloud save', monthly: 2 },
  {
    id: 'profile',
    name: 'Customizable profile',
    description: 'Custom theme on your profile',
    monthly: 2,
  },
] as const;

export type PlanId = (typeof PLANS)[number]['id'];
export type AddOnId = (typeof ADD_ONS)[number]['id'];

/** A year costs ten months: the design's "2 months free". */
export function priceFor(monthly: number, billing: Billing): number {
  return billing === 'yearly' ? monthly * 10 : monthly;
}

export function formatPrice(amount: number, billing: Billing, { plus = false } = {}): string {
  return `${plus ? '+' : ''}$${amount}/${billing === 'yearly' ? 'yr' : 'mo'}`;
}

export function findPlan(id: PlanId) {
  return PLANS.find((plan) => plan.id === id)!;
}

export function findAddOn(id: AddOnId) {
  return ADD_ONS.find((addOn) => addOn.id === id)!;
}

export function totalFor(
  plan: PlanId | null,
  addOns: readonly AddOnId[],
  billing: Billing,
): number {
  const monthly =
    (plan ? findPlan(plan).monthly : 0) +
    addOns.reduce((sum, id) => sum + findAddOn(id).monthly, 0);
  return priceFor(monthly, billing);
}
