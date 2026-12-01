import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('P0 Mobile Flow (360x640) & Accessibility', () => {
  test('calculator disguise -> 1+1= unlock -> 2-col home -> tap-only report -> free-first directory -> partner inbox -> 2+2= duress -> quick exit', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/');

    // 1. Calculator disguise & normal arithmetic
    await expect(page).toHaveTitle('Calculator');
    await expect(page.getByRole('heading', { name: 'Calculator' })).toBeVisible();

    const calcAxe = await new AxeBuilder({ page }).analyze();
    expect(
      calcAxe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
    ).toEqual([]);

    await page.getByTestId('calc-key-3').click();
    await page.getByTestId('calc-key-plus').click();
    await page.getByTestId('calc-key-4').click();
    await page.getByTestId('calc-key-eq').click();
    await expect(page.getByTestId('calc-display')).toHaveText('7');
    await page.getByTestId('calc-key-C').click();

    // 2. Secret formula 1+1= unlocks the 2-column Home screen
    await page.getByTestId('calc-key-1').click();
    await page.getByTestId('calc-key-plus').click();
    await page.getByTestId('calc-key-1').click();
    await page.getByTestId('calc-key-eq').click();

    await expect(page.getByText('You are in control here.')).toBeVisible();
    const homeAxe = await new AxeBuilder({ page }).analyze();
    expect(
      homeAxe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
    ).toEqual([]);

    // 3. Tap-only Report wizard (zero typing + big NumberPad)
    await page.getByRole('link', { name: /Tell what happened/i }).click();
    await page.getByTestId('incident-tile-physical').click();
    await page.getByTestId('report-next-btn').click();
    await page.getByTestId('when-today').click();
    await page.getByTestId('safe-yes').click();
    await page.getByTestId('report-next-btn').click(); // support toggles
    await page.getByRole('button', { name: 'Addis Ababa' }).click();
    await page.getByTestId('contact-check_back').click();

    // Big NumberPad 4-digit PIN
    await page.getByTestId('numpad-2').click();
    await page.getByTestId('numpad-4').click();
    await page.getByTestId('numpad-6').click();
    await page.getByTestId('numpad-8').click();
    await page.getByTestId('submit-report-btn').click();

    await expect(page.getByText('Saved Safely')).toBeVisible({ timeout: 15_000 });
    const caseCode = await page.getByTestId('receipt-case-code').innerText();
    expect(caseCode).toMatch(/^WS-/);

    // 4. Directory: free-first ordering & consent-based referral
    await page.getByRole('link', { name: /Help Near Me/i }).click();
    await expect(page.getByText('Get Help Directory')).toBeVisible();
    const items = page.locator('[data-testid^="dir-item-"]');
    const firstItemText = await items.first().innerText();
    expect(firstItemText).toContain('Free');

    await page.getByTestId('refer-btn-partner-osc-gandhi').click();
    await page.getByTestId('confirm-referral-btn').click();
    await expect(page.getByText(/SIMULATED referral encrypted/i)).toBeVisible();

    // 5. Partner Inbox check
    await page.goto('/partner');
    await page.getByTestId('partner-demo-login').click();
    await expect(page.getByText('Partner Referral Inbox')).toBeVisible();
    await expect(page.getByText('Audit Log (Zero Survivor PII)')).toBeVisible();

    // 6. Duress formula 2+2= opens harmless shopping-list Notes
    await page.goto('/');
    await page.getByTestId('calc-key-2').click();
    await page.getByTestId('calc-key-plus').click();
    await page.getByTestId('calc-key-2').click();
    await page.getByTestId('calc-key-eq').click();
    await expect(page.getByRole('heading', { name: 'Daily Notes' })).toBeVisible();

    // 7. Unlock with 1+1= then Quick Exit returns to Calculator
    await page.goto('/');
    await page.getByTestId('calc-key-1').click();
    await page.getByTestId('calc-key-plus').click();
    await page.getByTestId('calc-key-1').click();
    await page.getByTestId('calc-key-eq').click();
    await page.getByTestId('quick-exit-btn').click();
    await expect(page.getByRole('heading', { name: 'Calculator' })).toBeVisible();
  });
});
