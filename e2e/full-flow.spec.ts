import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('P1 & P2 Extended Modules (360x640)', () => {
  test('USSD *123#, Enat Bank Money, Marketplace, 20s Check-in Outbox, AI Guide, Pathways & Gap Map', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });

    // 1. USSD *123# Simulator (incl. Option 6 Money & independence)
    await page.goto('/ussd');
    await expect(page.getByText('SIMULATED').first()).toBeVisible();
    await page.getByTestId('ussd-dial-btn').click();
    await page.getByTestId('ussd-input').fill('4');
    await page.getByTestId('ussd-send-btn').click();
    await page.getByTestId('ussd-input').fill('2468');
    await page.getByTestId('ussd-send-btn').click();
    await expect(page.getByTestId('ussd-screen')).toContainText('1 Urgent help');
    await page.getByTestId('ussd-input').fill('6');
    await page.getByTestId('ussd-send-btn').click();
    await expect(page.getByTestId('ussd-screen')).toContainText('Enat Bank');

    const ussdAxe = await new AxeBuilder({ page }).analyze();
    expect(
      ussdAxe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
    ).toEqual([]);

    // 2. Unlock via Calculator 1+1=
    await page.goto('/');
    await page.getByTestId('calc-key-1').click();
    await page.getByTestId('calc-key-plus').click();
    await page.getByTestId('calc-key-1').click();
    await page.getByTestId('calc-key-eq').click();
    await expect(page.getByText('You are in control here.')).toBeVisible();

    // 3. Enat Bank Money & Independence module
    await page.getByRole('link', { name: /Money & independence/i }).click();
    await expect(page.getByTestId('enat-disclosure')).toContainText('proposed partner');
    await page.getByTestId('safe-fund-lawyer').click();
    await expect(page.getByText(/SIMULATED voucher/i)).toBeVisible();

    // 4. Private Support Marketplace: free first + booking
    await page.goto('/private-support');
    const proCards = page.locator('[data-testid^="pro-card-"]');
    const firstProText = await proCards.first().innerText();
    expect(firstProText).toContain('FREE / PRO BONO');
    await page.getByTestId('book-pro-pro-ewla-probono-1').click();
    await page.getByTestId('confirm-booking-btn').click();
    await expect(page.locator('[data-testid^="booking-BK-"]').first()).toBeVisible();

    // 5. Safety Check-in: 20s DEMO timer + Duress Check-in -> Partner Outbox
    await page.getByRole('link', { name: /Check-in/i }).click();
    await page.getByTestId('timer-20').click();
    await page.getByTestId('start-timer-btn').click();
    await expect(page.getByText(/Safe-return timer started for 20s/i)).toBeVisible();
    await page.getByTestId('duress-checkin-btn').first().click();
    await expect(page.getByText('Check-in recorded. Stay well.')).toBeVisible();

    // 6. AI Guide crisis escalation -> 7711
    await page.goto('/triage');
    await page.getByTestId('ai-guide-input').fill('I am in immediate danger');
    await page.getByTestId('ai-guide-submit').click();
    await expect(page.getByTestId('ai-guide-reply')).toContainText('7711');

    // 7. My Plan: Legal mandatory disclaimer + Wellbeing
    await page.getByRole('link', { name: /My Plan/i }).click();
    await page.getByTestId('myplan-tab-legal').click();
    await expect(page.getByTestId('legal-disclaimer')).toContainText(
      'Ethiopian-law review by a qualified lawyer: PENDING.'
    );
    await page.getByTestId('myplan-tab-wellbeing').click();
    await expect(page.getByText('Wellbeing & Grounding (Offline)')).toBeVisible();

    // 8. Partner Outbox & Gap Map (<5 suppressed)
    await page.goto('/partner');
    await page.getByTestId('partner-demo-login').click();
    await expect(page.getByText(/SIMULATED Check-in Outbox/i)).toBeVisible();
    await expect(page.getByText(/SIMULATED DURESS ESCALATION/i).first()).toBeVisible();
    await expect(page.getByText(/Small cells \(<5 reports\) suppressed/i)).toBeVisible();
  });
});
