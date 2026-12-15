import { expect, test } from '@playwright/test';

test.describe('THE 2BHK VERSE — Full-Stack E2E, Security, Responsive & Studio Verification', () => {
  test('renders public universe without EDITVERSE, console errors, or desktop/mobile overflow', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.getByText(/THE 2BHK VERSE/i).first()).toBeVisible();
    await expect(page.getByText(/NEW YEAR\. NEW SKILL\./i).first()).toBeVisible();

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toContain('EDITVERSE');

    const overflowDesktop = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflowDesktop).toBe(false);

    // Responsive mobile viewport check (390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/software');
    await expect(page.getByText(/Adobe Premiere Pro/i).first()).toBeVisible();
    const overflowMobile = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflowMobile).toBe(false);

    // Filter out expected benign resource warnings if any, assert 0 uncaught runtime errors
    expect(errors).toEqual([]);
  });

  test('enforces student role isolation, honest 503 AI unconfigured guard, and Owner Control Centre CMS security', async ({
    page,
  }) => {
    // 1. Unauthenticated /admin redirects to /login
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/login/);

    // 2. Student sign-in via real API credentials
    await page.getByLabel(/Email Address/i).fill('arjun.deshmukh@the2bhkverse.com');
    await page.getByLabel(/Password/i).fill('CreatorSample2026!');
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page).toHaveURL(/\/student/);

    // Attempting /admin as student returns 403 UI block
    await page.goto('/admin');
    await expect(page.getByText(/403 · Role Access Restricted/i)).toBeVisible();

    // 3. Honest 503 AI Unconfigured check (never fabricates fake AI reply)
    await page.goto('/student/ai');
    await expect(page.getByText(/UNCONFIGURED/i).first()).toBeVisible();
    await page.getByLabel(/Ask an editing/i).fill('How do speed graphs improve whip-pan titles?');
    await page.getByRole('button', { name: /Run AI Module/i }).click();
    await expect(page.getByText(/AI Provider Unconfigured on Server/i)).toBeVisible();

    // 4. Sign out and authenticate as real bootstrapped Owner
    await page.getByRole('button', { name: /Sign out/i }).first().click();
    await page.goto('/login');
    await page.getByLabel(/Email Address/i).fill('owner@the2bhkverse.com');
    await page.getByLabel(/Password/i).fill('E2EOwnerVault#2026');
    await page.getByRole('button', { name: /Sign In/i }).click();

    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByRole('heading', { name: /Owner Control Centre\./i })).toBeVisible();

    // 5. Switch theme live inside Theme Studio across Cyber Blue / Chartreuse / Orange
    await page.getByRole('link', { name: /Theme Studio/i }).first().click();
    await expect(page.getByRole('heading', { name: /Theme Studio\./i })).toBeVisible();
    await page.getByRole('button', { name: /cyber blue/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'cyber_blue');

    // 6. Verify XSS rejection in Homepage Builder
    await page.getByRole('link', { name: /Homepage Builder/i }).first().click();
    await expect(page.getByRole('heading', { name: /Homepage Builder\./i })).toBeVisible();
    await page.getByLabel('Section title hero').fill('<script>alert(1)</script>');
    await page.getByRole('button', { name: /Save Draft/i }).click();
    await expect(page.getByText(/Executable HTML\/script markup rejected/i)).toBeVisible();
  });
});
