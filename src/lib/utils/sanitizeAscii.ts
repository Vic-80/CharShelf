/**
 * ASCII art HTML sanitization utilities.
 *
 * The ASCII art stored in `works.ascii_art` is rendered via `{@html}`.
 * Although the generator (`asciiMapper.ts`) escapes characters and produces
 * only numeric `rgb()` colors, the HTML passes through the database. If a
 * row is ever modified outside the application (direct DB access, a future
 * bug, or another vulnerability), malicious markup could reach the browser.
 *
 * This module provides defense-in-depth: it parses the HTML, walks the DOM,
 * and rebuilds ONLY the structure produced by `imageDataToColoredAscii`.
 * Everything else is stripped.
 *
 * Allowed structure:
 * - Plain text nodes (escaped characters)
 * - `<span style="color:rgb(R,G,B)">text</span>` where R, G, B are 0–255
 * - `<br>` elements
 *
 * SSR behavior:
 * On the server, `DOMParser` is not available. The sanitizer returns `null`
 * so the component renders an empty container. After hydration, the client
 * re-computes the derived value with full sanitization. This guarantees no
 * unsanitized HTML ever reaches the server-rendered response.
 */

/** Maximum allowed length for ASCII art HTML (200 KB). */
export const MAX_ASCII_ART_LENGTH = 200_000;

/** Matches a valid inline color style: `color:rgb(R,G,B)`. */
const COLOR_STYLE_RE = /^color:\s*rgb\(\d{1,3},\d{1,3},\d{1,3}\)$/;

/**
 * Elements whose contents must NEVER be extracted or rendered.
 * These are discarded entirely without recursing into children.
 */
const DANGEROUS_TAGS = new Set([
	'script',
	'style',
	'iframe',
	'object',
	'embed',
	'noscript',
	'template',
	'link',
	'meta',
	'base',
	'svg',
	'math',
	'form',
	'input',
	'button',
	'textarea',
	'select',
	'video',
	'audio',
	'source',
	'track',
	'applet',
	'frame',
	'frameset'
]);

/**
 * Checks whether a CSS style string is a safe ASCII-art color style.
 * Only `color:rgb(R,G,B)` with integer values 0–255 is allowed.
 */
function isSafeColorStyle(style: string): boolean {
	if (!COLOR_STYLE_RE.test(style)) return false;
	const match = style.match(/rgb\((\d{1,3}),(\d{1,3}),(\d{1,3})\)/);
	if (!match) return false;
	return [match[1], match[2], match[3]].every((v) => {
		const n = Number(v);
		return Number.isInteger(n) && n >= 0 && n <= 255;
	});
}

/**
 * Recursively sanitizes a DOM node, returning only safe content.
 *
 * - Text nodes are kept (the browser escapes them on serialization).
 * - `<br>` elements are kept.
 * - `<span>` elements are kept only if their `style` is a safe color;
 *   their children are recursively sanitized.
 * - Dangerous elements are discarded entirely (no recursion).
 * - Other disallowed elements are discarded, but their children are
 *   recursively sanitized to extract any valid nested content.
 */
function sanitizeNode(node: Node, doc: Document): DocumentFragment | null {
	// Text nodes: keep (browser escapes on innerHTML serialization)
	if (node.nodeType === Node.TEXT_NODE) {
		const frag = doc.createDocumentFragment();
		frag.appendChild(doc.createTextNode(node.textContent ?? ''));
		return frag;
	}

	if (node.nodeType !== Node.ELEMENT_NODE) return null;

	const el = node as Element;
	const tag = el.tagName.toLowerCase();

	// Never recurse into dangerous elements
	if (DANGEROUS_TAGS.has(tag)) return null;

	// <br> is allowed
	if (tag === 'br') {
		const frag = doc.createDocumentFragment();
		frag.appendChild(doc.createElement('br'));
		return frag;
	}

	// <span> with a safe color style
	if (tag === 'span') {
		const style = el.getAttribute('style');
		if (style && isSafeColorStyle(style)) {
			const frag = doc.createDocumentFragment();
			const span = doc.createElement('span');
			// Rebuild the span with ONLY the style attribute.
			// Any other attributes (onclick, class, data-*, etc.) are dropped.
			span.setAttribute('style', style);
			for (const child of Array.from(el.childNodes)) {
				const childResult = sanitizeNode(child, doc);
				if (childResult) span.appendChild(childResult);
			}
			frag.appendChild(span);
			return frag;
		}
		// Unsafe span: discard the element but extract valid children
		const frag = doc.createDocumentFragment();
		for (const child of Array.from(el.childNodes)) {
			const childResult = sanitizeNode(child, doc);
			if (childResult) frag.appendChild(childResult);
		}
		return frag;
	}

	// Any other element: discard but extract valid children
	const frag = doc.createDocumentFragment();
	for (const child of Array.from(el.childNodes)) {
		const childResult = sanitizeNode(child, doc);
		if (childResult) frag.appendChild(childResult);
	}
	return frag;
}

/**
 * Sanitizes an ASCII art HTML string, returning only the safe subset.
 *
 * Returns `null` when:
 * - The input is null / empty / undefined
 * - The input exceeds MAX_ASCII_ART_LENGTH
 * - Running on the server (document unavailable)
 */
export function sanitizeAsciiHtml(html: string | null | undefined): string | null {
	if (html == null || html === '') return null;
	if (html.length > MAX_ASCII_ART_LENGTH) return null;

	// SSR guard: `document` is a browser API.
	if (typeof document === 'undefined') return null;

	// Use a <template> to parse the input. Unlike DOMParser.parseFromString
	// with 'text/html', the template fragment parser preserves leading and
	// trailing whitespace — which matters because ASCII art uses whitespace
	// meaningfully (rendered with white-space: pre).
	const template = document.createElement('template');
	template.innerHTML = html;

	const result = document.createDocumentFragment();
	for (const child of Array.from(template.content.childNodes)) {
		const sanitized = sanitizeNode(child, document);
		if (sanitized) result.appendChild(sanitized);
	}

	const container = document.createElement('div');
	container.appendChild(result);
	return container.innerHTML || null;
}

/**
 * Validates that an ASCII art HTML string is safe to store.
 *
 * Returns `true` if the input is null/empty (no art) or if sanitization
 * produces the exact same output (nothing was stripped).
 *
 * Intended for client-side form validation before saving to the database.
 */
export function isValidAsciiHtml(html: string | null | undefined): boolean {
	if (html == null || html === '') return true;
	if (html.length > MAX_ASCII_ART_LENGTH) return false;

	// Form validation runs on the client; DOMParser must be available.
	if (typeof DOMParser === 'undefined') return false;

	const sanitized = sanitizeAsciiHtml(html);
	return sanitized === html;
}
