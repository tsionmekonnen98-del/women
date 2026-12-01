import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('P0 Mobile Flow (360x640) & Accessibility', () => {
  test('disguise -> 7-tap onboarding -> PIN/duress -> triage -> report -> directory -> partner inbox -> quick exit', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/');

    // 1. Disguise: neutral tab title & decoy Daily Notes
    await expect(page).toHaveTitle('Daily Notes');
    await expect(page.getByRole('heading', { name: 'Daily Notes' })).toBeVisible();

    const decoyAxe = await new AxeBuilder({ page }).analyze();
    expect(
      decoyAxe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
    ).toEqual([]);

    // 2. Hidden first-time entry: Settings > About > tap version 7 times
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.getByRole('button', { name: /About Daily Notes/i }).click();
    const versionBtn = page.getByTestId('secret-version-btn');
    for (let i = 0; i < 7; i++) {
      await versionBtn.click();
    }

    // 3. Onboarding flow
    await expect(page.getByText('Choose your language')).toBeVisible();
    await page.getByTestId('lang-en').click();
    await page.getByTestId('onboarding-next').click(); // to card 1
    await page.getByTestId('onboarding-next').click(); // to card 2
    await expect(page.getByText('What this app cannot hide')).toBeVisible();
    await page.getByTestId('onboarding-next').click(); // to card 3
    await page.getByTestId('onboarding-next').click(); // to PIN setup

    await page.getByTestId('setup-pin-input').fill('2468');
    await page.getByTestId('setup-duress-input').fill('9999');
    await page.getByTestId('save-pins-btn').click();
    await page.getByTestId('finish-onboarding-btn').click();

    // Home screen visible
    await expect(page.getByText('You are in control here.')).toBeVisible();
    const homeAxe = await new AxeBuilder({ page }).analyze();
    expect(
      homeAxe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
    ).toEqual([]);

    // 4. Test Lock -> Wrong PIN -> Real PIN
    await page.getByRole('button', { name: 'Lock private space' }).click();
    await page.getByTestId('unlock-pin-input').fill('1111');
    await page.getByRole('button', { name: 'Unlock' }).click();
    await expect(page.getByText(/Incorrect PIN/i)).toBeVisible();

    await page.getByTestId('unlock-pin-input').fill('2468');
    await page.getByRole('button', { name: 'Unlock' }).click();
    await expect(page.getByText('You are in control here.')).toBeVisible();

    // 5. Triage (5 questions)
    await page.getByRole('link', { name: /I need help now/i }).click();
    await expect(page.getByText(/7711/).first()).toBeVisible();
    await page.getByTestId('triage-opt-yes').click();
    await page.getByTestId('triage-opt-yes').click();
    await page.getByTestId('triage-opt-no').click();
    await page.getByTestId('triage-opt-medical').click();
    await page.getByTestId('triage-finish-btn').click();
    await expect(page.getByText('Your Next Safe Steps')).toBeVisible();

    // 6. Confidential Report Wizard
    await page.getByRole('link', { name: /Make a Confidential Encrypted Report/i }).click();
    await page.getByTestId('report-narrative').fill('Synthetic demo narrative only.');
    await page.getByTestId('submit-report-btn').click();

    await expect(page.getByText('Encrypted Report Saved')).toBeVisible({ timeout: 15_000 });
    const caseCode = await page.getByTestId('receipt-case-code').innerText();
    expect(caseCode).toMatch(/^WS-/);

    // 7. Directory: free-first ordering & consent-based referral
    await page.getByRole('link', { name: /Get Help/i }).click();
    await expect(page.getByText('Get Help Directory')).toBeVisible();
    const items = page.locator('[data-testid^="dir-item-"]');
    const firstItemText = await items.first().innerText();
    expect(firstItemText).toContain('Free');

    await page.getByTestId('refer-btn-partner-osc-gandhi').click();
    await page.getByTestId('confirm-referral-btn').click();
    await expect(page.getByText(/SIMULATED referral encrypted/i)).toBeVisible();

    // 8. Partner Inbox check
    await page.goto('/partner');
    await page.getByTestId('partner-demo-login').click();
    await expect(page.getByText('Partner Referral Inbox')).toBeVisible();
    await expect(page.getByText('Audit Log (Zero Survivor PII)')).toBeVisible();

    // 9. Test Duress PIN -> shows harmless Daily Notes decoy with zero survivor data
    await page.goto('/');
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.getByRole('button', { name: /About Daily Notes/i }).click();
    const versionBtn2 = page.getByTestId('secret-version-btn');
    for (let i = 0; i < 7; i++) {
      await versionBtn2.click();
    }
    await page.getByTestId('onboarding-next').click();
    await page.getByTestId('onboarding-next').click();
    await page.getByTestId('onboarding-next').click();
    await page.getByTestId('onboarding-next').click();
    await page.getByTestId('setup-pin-input').fill('2468');
    await page.getByTestId('setup-duress-input').fill('9999');
    await page.getByTestId('save-pins-btn').click();
    await page.getByTestId('finish-onboarding-btn').click();
    await page.getByRole('button', { name: 'Lock private space' }).click();
    await page.getByTestId('unlock-pin-input').fill('9999');
    await page.getByRole('button', { name: 'Unlock' }).click();
    await expect(page.getByRole('heading', { name: 'Daily Notes' })).toBeVisible();

    // 10. Re-enter and verify Quick Exit button navigates away cleanly
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.getByRole('button', { name: /About Daily Notes/i }).click();
    const versionBtn3 = page.getByTestId('secret-version-btn');
    for (let i = 0; i < 7; i++) {
      await versionBtn3.click();
    }
    await page.getByTestId('unlock-pin-input').fill('2468');
    await page.getByRole('button', { name: 'Unlock' }).click();
    await page.route('https://www.wikipedia.org/**', (route) =>
      route.fulfill({ status: 200, body: '<html><body>Wikipedia Neutral</body></html>' })
    );
    await page.getByTestId('quick-exit-btn').click();
    await expect(page).toHaveURL(/wikipedia\.org/);
  });
});
