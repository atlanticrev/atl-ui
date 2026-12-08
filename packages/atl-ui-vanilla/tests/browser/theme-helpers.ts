import type { Locator, Page } from '@playwright/test';

export const contrastRatio = (foreground: string, background: string): number => {
	const luminance = (color: string): number => {
		const channels = color
			.match(/[\d.]+/g)
			?.slice(0, 3)
			.map(Number);

		if (!channels || channels.length !== 3) throw new Error(`Unsupported computed color: ${color}`);

		const linear = channels.map((channel) => {
			const value = channel / 255;

			return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
		});

		return (linear[0] ?? 0) * 0.2126 + (linear[1] ?? 0) * 0.7152 + (linear[2] ?? 0) * 0.0722;
	};

	const values = [luminance(foreground), luminance(background)].sort((left, right) => right - left);

	return ((values[0] ?? 0) + 0.05) / ((values[1] ?? 0) + 0.05);
};

export const setTheme = async (page: Page, theme: string | null, attribute = 'data-alt-theme'): Promise<void> => {
	await page.evaluate(
		({ nextTheme, nextAttribute }) => {
			document.documentElement.removeAttribute('data-alt-theme');

			document.documentElement.removeAttribute('data-theme');

			if (nextTheme) document.documentElement.setAttribute(nextAttribute, nextTheme);
		},
		{ nextAttribute: attribute, nextTheme: theme },
	);
};

export const readPalette = async (element: Locator): Promise<Record<string, string>> =>
	element.evaluate((node) => {
		const style = getComputedStyle(node);

		const palette: Record<string, string> = {};

		for (const name of Array.from(style)) {
			if (name.startsWith('--alt-color-') || name.startsWith('--alt-alert-') || name.startsWith('--alt-toast-')) {
				palette[name] = style.getPropertyValue(name).trim();
			}
		}

		return palette;
	});
