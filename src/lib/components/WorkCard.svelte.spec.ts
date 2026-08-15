import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import WorkCard from './WorkCard.svelte';

describe('WorkCard.svelte — ASCII art sanitization', () => {
	const baseWork = {
		id: '1',
		title: 'Test Work',
		type: 'movie' as const,
		year: 2024,
		created_at: new Date().toISOString(),
		ascii_art: null as string | null
	};

	it('renders valid ascii art', async () => {
		const { container } = render(WorkCard, {
			work: { ...baseWork, ascii_art: '<span style="color:rgb(255,0,0)">X</span>' }
		});
		const cover = container.querySelector('.card-cover');
		expect(cover).toBeTruthy();
		expect(cover!.textContent).toContain('X');
	});

	it('strips script tags from ascii_art', async () => {
		const { container } = render(WorkCard, {
			work: {
				...baseWork,
				ascii_art: '<script>alert("xss")</script><span style="color:rgb(255,0,0)">X</span>'
			}
		});
		const cover = container.querySelector('.card-cover');
		expect(cover).toBeTruthy();
		expect(cover!.querySelector('script')).toBeNull();
		expect(cover!.textContent).toContain('X');
	});

	it('strips img with onerror from ascii_art', async () => {
		const { container } = render(WorkCard, {
			work: { ...baseWork, ascii_art: '<img src=x onerror=alert(1)>' }
		});
		const cover = container.querySelector('.card-cover');
		expect(cover!.querySelector('img')).toBeNull();
	});

	it('strips event handler attributes from spans', async () => {
		const { container } = render(WorkCard, {
			work: {
				...baseWork,
				ascii_art: '<span onclick="alert(1)" style="color:rgb(0,0,0)">X</span>'
			}
		});
		const cover = container.querySelector('.card-cover');
		const span = cover!.querySelector('span');
		expect(span).toBeTruthy();
		expect(span!.getAttribute('onclick')).toBeNull();
		expect(span!.getAttribute('style')).toBe('color:rgb(0,0,0)');
	});
});
