// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest';
import { sanitizeAsciiHtml, isValidAsciiHtml, MAX_ASCII_ART_LENGTH } from './sanitizeAscii';

describe('sanitizeAsciiHtml', () => {
	it('returns null for null input', () => {
		expect(sanitizeAsciiHtml(null)).toBeNull();
	});

	it('returns null for empty string', () => {
		expect(sanitizeAsciiHtml('')).toBeNull();
	});

	it('returns null for undefined input', () => {
		expect(sanitizeAsciiHtml(undefined)).toBeNull();
	});

	it('returns null for input exceeding max length', () => {
		const longInput = 'x'.repeat(MAX_ASCII_ART_LENGTH + 1);
		expect(sanitizeAsciiHtml(longInput)).toBeNull();
	});

	it('preserves valid colored ascii art', () => {
		const input = '<span style="color:rgb(255,0,0)">X</span>';
		expect(sanitizeAsciiHtml(input)).toBe(input);
	});

	it('preserves plain text', () => {
		expect(sanitizeAsciiHtml('hello world')).toBe('hello world');
	});

	it('preserves escaped HTML entities as text', () => {
		const input = '&lt;script&gt;';
		expect(sanitizeAsciiHtml(input)).toBe(input);
	});

	it('preserves multiple spans separated by newlines', () => {
		const input =
			'<span style="color:rgb(255,0,0)">X</span>\n<span style="color:rgb(0,255,0)">Y</span>';
		expect(sanitizeAsciiHtml(input)).toBe(input);
	});

	it('preserves br elements', () => {
		expect(sanitizeAsciiHtml('line1<br>line2')).toBe('line1<br>line2');
	});

	it('strips script tags entirely', () => {
		expect(sanitizeAsciiHtml('<script>alert("xss")</script>')).toBeNull();
	});

	it('strips img tags', () => {
		expect(sanitizeAsciiHtml('<img src=x onerror=alert(1)>')).toBeNull();
	});

	it('strips iframe tags', () => {
		expect(sanitizeAsciiHtml('<iframe src="https://evil.com"></iframe>')).toBeNull();
	});

	it('strips svg tags', () => {
		expect(sanitizeAsciiHtml('<svg onload=alert(1)></svg>')).toBeNull();
	});

	it('removes event handler attributes from spans', () => {
		const input = '<span onclick="alert(1)" style="color:rgb(0,0,0)">X</span>';
		expect(sanitizeAsciiHtml(input)).toBe('<span style="color:rgb(0,0,0)">X</span>');
	});

	it('strips span with non-color style but keeps text', () => {
		const input = '<span style="color:rgb(0,0,0); background:url(javascript:alert(1))">X</span>';
		expect(sanitizeAsciiHtml(input)).toBe('X');
	});

	it('strips span with out-of-range color values', () => {
		expect(sanitizeAsciiHtml('<span style="color:rgb(999,0,0)">X</span>')).toBe('X');
	});

	it('extracts valid content from disallowed wrapper elements', () => {
		const input = '<div><span style="color:rgb(0,0,0)">ok</span></div>';
		expect(sanitizeAsciiHtml(input)).toBe('<span style="color:rgb(0,0,0)">ok</span>');
	});

	it('strips anchor tags but keeps text content', () => {
		expect(sanitizeAsciiHtml('<a href="javascript:alert(1)">click</a>')).toBe('click');
	});

	it('handles mixed valid and invalid content', () => {
		const input =
			'<span style="color:rgb(255,0,0)">A</span><script>alert(1)</script><span style="color:rgb(0,255,0)">B</span>';
		expect(sanitizeAsciiHtml(input)).toBe(
			'<span style="color:rgb(255,0,0)">A</span><span style="color:rgb(0,255,0)">B</span>'
		);
	});
});

describe('isValidAsciiHtml', () => {
	it('returns true for null input', () => {
		expect(isValidAsciiHtml(null)).toBe(true);
	});

	it('returns true for empty string', () => {
		expect(isValidAsciiHtml('')).toBe(true);
	});

	it('returns true for valid ascii art', () => {
		expect(isValidAsciiHtml('<span style="color:rgb(255,0,0)">X</span>')).toBe(true);
	});

	it('returns true for plain text', () => {
		expect(isValidAsciiHtml('hello')).toBe(true);
	});

	it('returns false for input with script tags', () => {
		expect(isValidAsciiHtml('<script>alert(1)</script>')).toBe(false);
	});

	it('returns false for input exceeding max length', () => {
		expect(isValidAsciiHtml('x'.repeat(MAX_ASCII_ART_LENGTH + 1))).toBe(false);
	});

	it('returns false for input with disallowed wrapper elements', () => {
		expect(isValidAsciiHtml('<div><span style="color:rgb(0,0,0)">ok</span></div>')).toBe(false);
	});
});
