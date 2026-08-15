import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import AsciiPreview from './AsciiPreview.svelte';

describe('AsciiPreview.svelte — ASCII art sanitization', () => {
	it('renders valid ascii art', async () => {
		const { container } = render(AsciiPreview, {
			html: '<span style="color:rgb(0,255,0)">Y</span>'
		});
		const pre = container.querySelector('.ascii-preview');
		expect(pre).toBeTruthy();
		expect(pre!.textContent).toContain('Y');
	});

	it('strips script tags from html', async () => {
		const { container } = render(AsciiPreview, {
			html: '<script>alert("xss")</script><span style="color:rgb(0,255,0)">Y</span>'
		});
		const pre = container.querySelector('.ascii-preview');
		expect(pre!.querySelector('script')).toBeNull();
		expect(pre!.textContent).toContain('Y');
	});

	it('does not render when html is null', async () => {
		const { container } = render(AsciiPreview, { html: null });
		expect(container.querySelector('.ascii-preview')).toBeNull();
	});
});
