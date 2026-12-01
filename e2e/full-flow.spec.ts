import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('P1 & P2 Extended Modules (360x640)', () => {
  test('USSD *123#, Marketplace booking, Check-in duress, AI Guide, Pathways & Gap Map', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });

    // 1. USSD *123# Simulator
    await page.goto('/ussd');
    await expect(page.getByText('SIMULATED').first()).toBeVisible();
    await page.getByTestId('ussd-dial-btn').click();
    await expect(page.getByTestId('ussd-screen')).toContainText('1 አማርኛ');
    await page.getByTestId('ussd-input').fill('4');
    await page.getByTestId('ussd-send-btn').click();
    await page.getByTestId('ussd-input').fill('2468');
    await page.getByTestId('ussd-send-btn').click();
    await expect(page.getByTestId('ussd-screen')).toContainText('1 Urgent help');

    const ussdAxe = await new AxeBuilder({ page }).analyze();
    expect(
      ussdAxe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
    ).toEqual([]);

    // 2. Unlock Safe Mode to test Private Support, Check-in, My Plan
    await page.goto('/');
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.getByRole('button', { name: /About Daily Notes/i }).click();
    const versionBtn = page.getByTestId('secret-version-btn');
    for (let i = 0; i < 7; i++) {
      await versionBtn.click();
    }
    await page.getByTestId('onboarding-next').click();
    await page.getByTestId('onboarding-next').click();
    await page.getByTestId('onboarding-next').click();
    await page.getByTestId('onboarding-next').click();
    await page.getByTestId('setup-pin-input').fill('2468');
    await page.getByTestId('save-pins-btn').click();
    await page.getByTestId('finish-onboarding-btn').click();

    // 3. Private Support Marketplace: free first + booking
    await page.getByRole('link', { name: /Private support/i }).click();
    const proCards = page.locator('[data-testid^="pro-card-"]');
    const firstProText = await proCards.first().innerText();
    expect(firstProText).toContain('FREE / PRO BONO');

    await page.getByTestId('book-pro-pro-ewla-probono-1').click();
    await page.getByTestId('confirm-booking-btn').click();
    await expect(page.locator('[data-testid^="booking-BK-"]').first()).toBeVisible();

    // 4. Safety Check-in & Duress Check-in
    await page.getByRole('link', { name: /Check-in/i }).click();
    await page.getByTestId('start-timer-btn').click();
    await expect(page.getByText(/Safe-return timer started/i)).toBeVisible();
    await page.getByTestId('duress-checkin-btn').first().click();
    await expect(page.getByText('Check-in recorded. Stay well.')).toBeVisible();

    // 5. AI Guide crisis escalation -> 7711
    await page.goto('/triage');
    await page.getByTestId('ai-guide-input').fill('I am in immediate danger');
    await page.getByTestId('ai-guide-submit').click();
    await expect(page.getByTestId('ai-guide-reply')).toContainText('7711');

    // 6. My Plan: Legal mandatory disclaimer + Wellbeing + Consent Ledger
    await page.getByRole('link', { name: /My Plan/i }).click();
    await page.getByTestId('myplan-tab-legal').click();
    await expect(page.getByTestId('legal-disclaimer')).toContainText(
      'Ethiopian-law review by a qualified lawyer: PENDING.'
    );
    await page.getByTestId('myplan-tab-wellbeing').click();
    await expect(page.getByText('Wellbeing & Grounding (Offline)')).toBeVisible();

    // 7. Partner Gap Map: suppressed small cells
    await page.goto('/partner');
    await page.getByTestId('partner-demo-login').click();
    await expect(page.getByText(/Small cells \(<5 reports\) suppressed/i)).toBeVisible();
  });
});
