import { defineStory, example } from '../story-factory';

const metric = (label: string, value: string, path: string): string => `
<div class="alt-theme-metric">
	<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
		<path d="${path}" stroke-linecap="round" stroke-linejoin="round"></path>
	</svg>
	<dt class="alt-visually-hidden">${label}</dt><dd>${value}</dd>
</div>`;

const metrics = [
	metric(
		'Steps',
		'12.6K',
		'M9 3c-3 0-4 5-2 7s4 1 4-2S11 3 9 3Zm7 8c-3 0-4 5-2 7s4 1 4-2-1-5-2-5ZM6 14l3 2-2 5-3-2Zm8-9 3 1 1-3-3-1Z',
	),
	metric('Heart rate', '80', 'M20 5c-2-2-5-1-8 2-3-3-6-4-8-2-4 4 2 9 8 14 6-5 12-10 8-14Z'),
	metric('Battery', '100%', 'M3 7h17v11H3Zm17 3h2v5h-2M6 10v5m4-5v5m4-5v5'),
].join('');

const modeExample = (mode: 'light' | 'dark'): string => `
<section class="alt-theme-mode" data-alt-theme="${mode}" aria-label="${mode} theme preview">
	<strong>${mode === 'light' ? 'Light' : 'Dark'} surface</strong>
	<p>Quiet surfaces. Clear boundaries.</p>
	<button class="alt-button" data-variant="outlined" type="button">View details</button>
</section>`;

export const themeStory = defineStory({
	id: 'theme',
	title: 'Theme foundation',
	group: 'Native CSS',
	summary: 'Black surfaces, light ink and fine outlines. A compact, data-first default with an explicit light mode.',
	examples: [
		example(
			'At a glance',
			`<section class="alt-theme-display" aria-label="Daily activity at 10:10 on Saturday 1">
	<p class="alt-theme-display__time" aria-hidden="true">1010</p>
	<p class="alt-theme-display__date">SAT 1</p>
	<dl class="alt-theme-display__metrics">${metrics}</dl>
</section>`,
			'Large figures lead; three outlined rows keep related readings together.',
		),
		example('Explicit modes', modeExample('light') + modeExample('dark')),
		example(
			'Actions and states',
			`<div class="alt-theme-states">
	<button class="alt-button" data-variant="filled" type="button">Start activity</button>
	<button class="alt-button" data-variant="outlined" type="button">View history</button>
	<button class="alt-button" data-variant="outlined" disabled type="button">Unavailable</button>
	<alt-input label="Daily target" value="12000" type="number"></alt-input>
</div>`,
			'Use Tab to inspect focus. Hit targets and control behavior stay consistent.',
		),
		example(
			'Semantic feedback',
			`<div class="alt-theme-states">
	<alt-alert severity="success">Activity saved.</alt-alert>
	<alt-alert severity="warning">Battery is running low.</alt-alert>
	<alt-alert severity="error">Sync failed. Try again.</alt-alert>
</div>`,
			'Status uses a named message and icon as well as a restrained semantic color.',
		),
	],
});
