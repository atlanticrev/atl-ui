import type { AltSearchElementApi } from '../../src';

import { findElement, findElements } from './dom';
import { setActiveNavigation } from './navigation';

const updateVisibleStories = (query: string): void => {
	const normalized = query.trim().toLowerCase();

	const stories = findElements<HTMLElement>(document, '.alt-story');

	let visible = 0;

	for (const story of stories) {
		const matches = !normalized || story.dataset.search?.includes(normalized);

		story.hidden = !matches;

		visible += Number(matches);

		const link = document.querySelector<HTMLElement>(`[data-story-link="${story.id}"]`);

		if (link) link.hidden = !matches;
	}

	for (const group of findElements<HTMLElement>(document, '[data-story-group]')) {
		const links = findElements<HTMLElement>(group, '[data-story-link]');

		group.hidden = links.every((link) => link.hidden);
	}

	const componentLabel = visible === 1 ? 'component' : 'components';

	findElement<HTMLElement>(document, '#catalog-count').textContent = `${visible} ${componentLabel}`;
};

export const bindCatalogControls = (): void => {
	const search = findElement<AltSearchElementApi>(document, '#catalog-search');

	const themeButton = findElement<HTMLButtonElement>(document, '#catalog-theme');

	const currentTheme = (): string =>
		document.documentElement.dataset.altTheme ?? document.documentElement.dataset.theme ?? 'dark';

	const updateThemeLabel = (): void => {
		themeButton.textContent = currentTheme() === 'light' ? 'Dark theme' : 'Light theme';
	};

	updateThemeLabel();

	search.addEventListener('alt-input', () => updateVisibleStories(search.value));

	themeButton.addEventListener('click', () => {
		document.documentElement.dataset.altTheme = currentTheme() === 'light' ? 'dark' : 'light';

		updateThemeLabel();
	});

	updateVisibleStories('');

	window.addEventListener('hashchange', () => setActiveNavigation(location.hash.slice(1)));

	setActiveNavigation(location.hash.slice(1));
};
