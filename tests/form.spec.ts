// End-to-end user stories, written as in FM's "End-to-end tests" article:
// each story reads "as a user, I want …, so that …", one helper per part.
import { expect, test, type Page } from '@playwright/test';

const next = (page: Page) => page.getByRole('button', { name: 'Next Step' }).click();
const back = (page: Page) => page.getByRole('button', { name: 'Go Back' }).click();
const heading = (page: Page) => page.getByRole('heading', { level: 1 });

async function asAUserOnTheForm(page: Page) {
  await page.goto('/');
  await expect(heading(page)).toHaveText('Personal info');
}

async function iFillInMyInfo(page: Page) {
  await page.getByLabel('Name').fill('Vanessa Mint');
  await page.getByLabel('Email Address').fill('vanessamint@email.com');
  await page.getByLabel('Phone Number').fill('+1 234 567 890');
  await next(page);
}

async function iPickAPlan(page: Page, plan: string, { yearly = false } = {}) {
  await page.getByText(plan, { exact: true }).click();
  if (yearly) await page.getByRole('switch', { name: 'Yearly billing' }).check();
  await next(page);
}

async function iPickAddOns(page: Page, ...addOns: string[]) {
  for (const addOn of addOns) await page.getByRole('checkbox', { name: addOn }).check();
  await next(page);
}

test.describe('ordering a subscription', () => {
  test('I want to see a summary of my selections, so that I can confirm my order', async ({
    page,
  }) => {
    await asAUserOnTheForm(page);
    await iFillInMyInfo(page);
    await iPickAPlan(page, 'Arcade', { yearly: true });
    await iPickAddOns(page, 'Online service', 'Larger storage');

    await expect(heading(page)).toHaveText('Finishing up');
    await expect(page.getByText('Arcade (Yearly)')).toBeVisible();
    await expect(page.getByText('$90/yr', { exact: true })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Add-ons' }).getByRole('listitem')).toHaveText([
      'Online service+$10/yr',
      'Larger storage+$20/yr',
    ]);
    await expect(page.locator('.summary__total')).toHaveText('Total (per year)+$120/yr');

    await page.getByRole('button', { name: 'Confirm' }).click();
    await expect(heading(page)).toHaveText('Thank you!');
    await expect(heading(page)).toBeFocused();
  });
});

test.describe('validation', () => {
  test('I want to be told what is missing on step 1, so that I can fix it before moving on', async ({
    page,
  }) => {
    await asAUserOnTheForm(page);
    await next(page);

    await expect(page.getByText('This field is required')).toHaveCount(3);
    await expect(page.getByLabel('Name')).toBeFocused();

    await page.getByLabel('Name').fill('Vanessa Mint');
    await page.getByLabel('Email Address').fill('vanessamint@');
    await page.getByLabel('Phone Number').fill('+1 234 567 890');
    await expect(page.getByText('This field is required')).toHaveCount(0);
    await next(page);

    await expect(page.getByText('Enter a valid email address')).toBeVisible();
    await expect(page.getByLabel('Email Address')).toBeFocused();
    await expect(heading(page)).toHaveText('Personal info');
  });

  test('I want to be told to pick a plan, so that I cannot order without one', async ({ page }) => {
    await asAUserOnTheForm(page);
    await iFillInMyInfo(page);
    await next(page);

    await expect(page.getByText('Please select a plan')).toBeVisible();
    await expect(heading(page)).toHaveText('Select your plan');

    await iPickAPlan(page, 'Pro');
    await expect(heading(page)).toHaveText('Pick add-ons');
  });
});

test.describe('changing my order', () => {
  test('I want to go back and change my plan, so that the summary shows what I really want', async ({
    page,
  }) => {
    await asAUserOnTheForm(page);
    await iFillInMyInfo(page);
    await iPickAPlan(page, 'Arcade');
    await iPickAddOns(page, 'Customizable profile');
    await expect(page.locator('.summary__total')).toHaveText('Total (per month)+$11/mo');

    await page.getByRole('button', { name: 'Change plan' }).click();
    await expect(page.getByRole('radio', { name: 'Arcade' })).toBeChecked();
    await iPickAPlan(page, 'Advanced', { yearly: true });
    await expect(page.getByRole('checkbox', { name: 'Customizable profile' })).toBeChecked();
    await next(page);

    await expect(page.getByText('Advanced (Yearly)')).toBeVisible();
    await expect(page.locator('.summary__total')).toHaveText('Total (per year)+$140/yr');
  });

  test('I want Go Back to keep what I entered, so that I do not have to type it again', async ({
    page,
  }) => {
    await asAUserOnTheForm(page);
    await iFillInMyInfo(page);
    await back(page);

    await expect(page.getByLabel('Name')).toHaveValue('Vanessa Mint');
    await expect(page.getByLabel('Phone Number')).toHaveValue('+1 234 567 890');
  });
});

test.describe('keyboard', () => {
  test('I want to order with the keyboard alone, so that I do not need a mouse', async ({
    page,
  }) => {
    await asAUserOnTheForm(page);
    await page.keyboard.press('Tab');
    await page.keyboard.type('Vanessa Mint');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.type('+1 234 567 890');
    // a refused Next sends the focus to the first field with an error
    await page.keyboard.press('Enter');
    await expect(page.getByLabel('Email Address')).toBeFocused();
    await page.keyboard.type('vanessamint@email.com');
    await page.keyboard.press('Enter');
    await expect(heading(page)).toHaveText('Select your plan');
    // a new step sends the focus to its heading
    await expect(heading(page)).toBeFocused();

    // refused without a plan: Tab past the radios and the switch to Next, focus returns to the plans
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Next Step' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('radio', { name: 'Arcade' })).toBeFocused();

    // arrows move and select
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('radio', { name: 'Advanced' })).toBeChecked();
    // the selected card has a thicker edge, not just another colour
    await expect(page.locator('label.plan').nth(1)).toHaveCSS('box-shadow', /inset/);
    await expect(page.locator('label.plan').nth(0)).toHaveCSS('box-shadow', 'none');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await expect(page.getByRole('switch', { name: 'Yearly billing' })).toBeChecked();
    await page.keyboard.press('Enter');
    await expect(heading(page)).toHaveText('Pick add-ons');
    await expect(heading(page)).toBeFocused();

    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await expect(page.getByRole('checkbox', { name: 'Online service' })).toBeChecked();
    await page.keyboard.press('Enter');
    await expect(heading(page)).toHaveText('Finishing up');
    await expect(heading(page)).toBeFocused();
    await expect(page.locator('.summary__total')).toHaveText('Total (per year)+$130/yr');
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('I want the buttons always in reach, so that I do not scroll to find them', async ({
    page,
  }) => {
    await asAUserOnTheForm(page);
    await expect(page.getByRole('button', { name: 'Next Step' })).toBeInViewport();
    await iFillInMyInfo(page);
    await iPickAPlan(page, 'Arcade');
    await iPickAddOns(page, 'Online service', 'Larger storage', 'Customizable profile');
    await expect(page.getByRole('button', { name: 'Confirm' })).toBeInViewport();
  });
});
