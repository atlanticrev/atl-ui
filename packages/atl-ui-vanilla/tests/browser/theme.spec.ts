import { expect, test } from '@playwright/test';

import { contrastRatio, readPalette, setTheme } from './theme-helpers';

test.beforeEach(async ({ page }) => {
	await page.goto('/storybook.html');

	await expect(page.locator('html')).toHaveAttribute('data-storybook-ready', 'true');
});

test('the unconfigured default is black and matches both explicit dark aliases', async ({ page }) => {
	await expect(page.locator('html')).not.toHaveAttribute('data-alt-theme');

	await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(0, 0, 0)');

	await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');

	const defaultPalette = await readPalette(page.locator('html'));

	for (const attribute of ['data-alt-theme', 'data-theme']) {
		await setTheme(page, 'dark', attribute);

		expect(await readPalette(page.locator('html'))).toEqual(defaultPalette);
	}

	await page.locator('html').evaluate((node) => {
		node.setAttribute('data-alt-theme', 'light');

		node.setAttribute('data-theme', 'dark');
	});

	await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');

	await page.locator('html').evaluate((node) => {
		node.setAttribute('data-alt-theme', 'dark');

		node.setAttribute('data-theme', 'light');
	});

	await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
});

test('nested modes resolve full palettes and aliases while inheriting consumer dimensions', async ({ page }) => {
	for (const outer of ['light', 'dark']) {
		const inner = outer === 'light' ? 'dark' : 'light';

		await setTheme(page, inner);

		const expected = await readPalette(page.locator('html'));

		await setTheme(page, outer);

		await page.locator('#theme').evaluate((node, mode) => {
			node.querySelector('#theme-boundary')?.remove();

			const wrapper = document.createElement('div');

			wrapper.id = 'theme-boundary';

			wrapper.style.setProperty('--alt-radius-sm', '19px');

			wrapper.innerHTML = `<section data-alt-theme="${mode}" class="alt-card">
				<button class="alt-button" data-variant="filled" type="button">Nested action</button>
				<span class="alias" style="background:var(--alt-surface);color:var(--alt-ink)">Alias text</span>
			</section>`;

			node.append(wrapper);
		}, inner);

		const boundary = page.locator('#theme-boundary section');

		expect(await readPalette(boundary)).toEqual(expected);

		await expect(boundary.locator('button')).toHaveCSS('border-radius', '19px');

		const colors = await boundary.evaluate((node) => {
			const alias = node.querySelector('.alias');

			if (!alias) throw new Error('Missing alias fixture');

			return { alias: getComputedStyle(alias).color, ink: getComputedStyle(node).color };
		});

		expect(colors.alias).toBe(colors.ink);
	}
});

test('keyboard theme switching exposes visible focus and retains disabled control state', async ({
	browserName,
	page,
}) => {
	const toggle = page.locator('#catalog-theme');

	await expect(toggle).toHaveText('Light theme');

	await page.locator('.alt-catalog-header__brand').focus();

	await page.keyboard.press('Tab');

	await expect(page.locator('#catalog-search input')).toBeFocused();

	const buttonNavigation = process.platform === 'darwin' && browserName === 'webkit' ? 'Alt+Tab' : 'Tab';

	await page.keyboard.press(buttonNavigation);

	await expect(toggle).toBeFocused();

	expect(await toggle.evaluate((node) => node.matches(':focus-visible'))).toBe(true);

	expect(await toggle.evaluate((node) => getComputedStyle(node).boxShadow)).not.toBe('none');

	await page.keyboard.press('Space');

	await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');

	await expect(toggle).toHaveText('Dark theme');

	await expect(toggle).toBeFocused();

	expect(await toggle.evaluate((node) => getComputedStyle(node).boxShadow)).not.toBe('none');

	await page.keyboard.press('Enter');

	await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');

	await expect(toggle).toBeFocused();

	expect(await toggle.evaluate((node) => getComputedStyle(node).boxShadow)).not.toBe('none');

	await expect(page.locator('#theme button:disabled')).toBeDisabled();

	expect((await toggle.boundingBox())?.height).toBeGreaterThanOrEqual(40);
});

test('all alert severities retain readable text and icon contrast in every mode', async ({ page }) => {
	for (const mode of [null, 'light', 'dark']) {
		await setTheme(page, mode);

		const alerts = page.locator('#alert [data-story-example="Variants"] alt-alert');

		for (const alert of await alerts.all()) {
			const colors = await alert.evaluate((node) => {
				const icon = node.querySelector('.alt-alert__icon');

				const style = getComputedStyle(node);

				return { bg: style.backgroundColor, icon: icon ? getComputedStyle(icon).color : '', text: style.color };
			});

			expect(contrastRatio(colors.text, colors.bg), `${mode} alert text`).toBeGreaterThanOrEqual(4.5);

			expect(contrastRatio(colors.icon, colors.bg), `${mode} alert icon`).toBeGreaterThanOrEqual(3);
		}
	}
});
