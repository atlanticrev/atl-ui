import { join } from 'node:path';

import { compile } from 'sass';
import { describe, expect, it } from 'vitest';

const packageRoot = process.cwd().endsWith('atl-ui-vanilla')
	? process.cwd()
	: join(process.cwd(), 'packages/atl-ui-vanilla');
const stylesheet = (name: string): string => compile(join(packageRoot, 'src/styles', `${name}.scss`)).css;

describe('public stylesheet entrypoints', () => {
	it('allows consumer palettes with recipes independently from bundled defaults', () => {
		const tokens = stylesheet('core');

		const recipes = stylesheet('theme');

		const combined = stylesheet('default');

		expect(tokens).not.toContain('.alt-button');

		expect(tokens).not.toContain('@layer alt.reset {');

		expect(tokens).toContain('--alt-color-bg:');

		expect(recipes).toContain('.alt-button');

		expect(recipes).not.toContain('--alt-color-bg:');

		expect(combined).toContain(tokens.trim());

		expect(combined).toContain(
			recipes.replace('@layer alt.reset, alt.tokens, alt.components, alt.utilities, alt.overrides;', '').trim(),
		);
	});
});
