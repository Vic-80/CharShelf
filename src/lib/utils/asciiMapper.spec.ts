import { describe, it, expect } from 'vitest';
import {
	computeBrightness,
	applyContrast,
	brightnessToChar,
	pixelToChar,
	imageDataToAscii,
	imageDataToColoredAscii,
	quantizeChannel,
	invertChannel,
	CHARSETS,
	DEFAULT_CHARSET
} from './asciiMapper';

// ============================================
// Test helpers
// ============================================

type Pixel = [number, number, number, number?];

/**
 * Builds a mock ImageData from a flat list of pixels (row-major).
 * `makeImageData(2, 1, [[0,0,0],[255,255,255]])` is a 2×1 grid.
 */
function makeImageData(width: number, height: number, pixels: Pixel[]): ImageData {
	const data = new Uint8ClampedArray(width * height * 4);

	pixels.forEach((p, i) => {
		data[i * 4 + 0] = p[0];
		data[i * 4 + 1] = p[1];
		data[i * 4 + 2] = p[2];
		data[i * 4 + 3] = p[3] ?? 255;
	});

	return { data, width, height, colorSpace: 'srgb' } as ImageData;
}

// ============================================
// computeBrightness
// ============================================

describe('computeBrightness', () => {
	it('returns 0 for black', () => {
		expect(computeBrightness(0, 0, 0)).toBe(0);
	});

	it('returns 255 for white', () => {
		expect(computeBrightness(255, 255, 255)).toBe(255);
	});

	it('weights green most, then red, then blue', () => {
		const red = computeBrightness(255, 0, 0);
		const green = computeBrightness(0, 255, 0);
		const blue = computeBrightness(0, 0, 255);

		expect(green).toBeGreaterThan(red);
		expect(red).toBeGreaterThan(blue);
	});

	it('matches ITU-R BT.601 coefficients', () => {
		expect(computeBrightness(255, 0, 0)).toBeCloseTo(76.245, 3);
		expect(computeBrightness(0, 255, 0)).toBeCloseTo(149.685, 3);
		expect(computeBrightness(0, 0, 255)).toBeCloseTo(29.07, 3);
	});
});

// ============================================
// applyContrast
// ============================================

describe('applyContrast', () => {
	it('leaves brightness unchanged when contrast is 1', () => {
		expect(applyContrast(0, 1)).toBe(0);
		expect(applyContrast(128, 1)).toBe(128);
		expect(applyContrast(255, 1)).toBe(255);
	});

	it('keeps the midpoint (128) fixed regardless of contrast', () => {
		expect(applyContrast(128, 0.5)).toBe(128);
		expect(applyContrast(128, 2)).toBe(128);
		expect(applyContrast(128, 3.7)).toBe(128);
	});

	it('increases separation when contrast > 1', () => {
		expect(applyContrast(100, 2)).toBeLessThan(100);
		expect(applyContrast(200, 2)).toBeGreaterThan(200);
	});

	it('compresses towards the midpoint when contrast < 1', () => {
		expect(applyContrast(100, 0.5)).toBeGreaterThan(100);
		expect(applyContrast(200, 0.5)).toBeLessThan(200);
	});

	it('clamps to [0, 255]', () => {
		expect(applyContrast(0, 3)).toBe(0);
		expect(applyContrast(255, 3)).toBe(255);
		expect(applyContrast(10, 5)).toBe(0);
		expect(applyContrast(245, 5)).toBe(255);
	});
});

// ============================================
// brightnessToChar
// ============================================

describe('brightnessToChar', () => {
	it('maps brightness 0 to the first (darkest) character', () => {
		expect(brightnessToChar(0, '@·')).toBe('@');
	});

	it('maps brightness 255 to the last (lightest) character', () => {
		expect(brightnessToChar(255, '@·')).toBe('·');
	});

	it('always returns the sole character for a 1-char charset', () => {
		expect(brightnessToChar(0, '█')).toBe('█');
		expect(brightnessToChar(128, '█')).toBe('█');
		expect(brightnessToChar(255, '█')).toBe('█');
	});

	it('applies contrast before mapping', () => {
		const charset = '@%=';
		// brightness 180: without contrast lands at index 1; with contrast 2 lands at index 2.
		expect(brightnessToChar(180, charset, 1)).toBe('%');
		expect(brightnessToChar(180, charset, 2)).toBe('=');
	});
});

// ============================================
// pixelToChar
// ============================================

describe('pixelToChar', () => {
	it('composes brightness and char mapping', () => {
		expect(pixelToChar(0, 0, 0, '@·')).toBe('@');
		expect(pixelToChar(255, 255, 255, '@·')).toBe('·');
	});

	it('uses the default charset when none is provided', () => {
		expect(pixelToChar(0, 0, 0)).toBe(DEFAULT_CHARSET[0]);
		expect(pixelToChar(255, 255, 255)).toBe(DEFAULT_CHARSET[DEFAULT_CHARSET.length - 1]);
	});
});

// ============================================
// invertChannel & quantizeChannel
// ============================================

describe('invertChannel', () => {
	it('inverts the extremes', () => {
		expect(invertChannel(0)).toBe(255);
		expect(invertChannel(255)).toBe(0);
	});

	it('inverts mid-range values', () => {
		expect(invertChannel(128)).toBe(127);
		expect(invertChannel(64)).toBe(191);
	});
});

describe('quantizeChannel', () => {
	it('keeps 0 and 255 with 16 levels', () => {
		expect(quantizeChannel(0, 16)).toBe(0);
		expect(quantizeChannel(255, 16)).toBe(255);
	});

	it('snaps to multiples of 17 with 16 levels', () => {
		// step = 255 / (16 - 1) = 17
		expect(quantizeChannel(8, 16)).toBe(0);
		expect(quantizeChannel(9, 16)).toBe(17);
		expect(quantizeChannel(127, 16)).toBe(119); // round(127/17) * 17 = 7 * 17
	});

	it('collapses to 0 or 255 with 2 levels', () => {
		expect(quantizeChannel(100, 2)).toBe(0);
		expect(quantizeChannel(200, 2)).toBe(255);
	});
});

// ============================================
// imageDataToAscii (monochrome)
// ============================================

describe('imageDataToAscii', () => {
	it('maps a single black pixel to the first char', () => {
		const img = makeImageData(1, 1, [[0, 0, 0]]);
		expect(imageDataToAscii(img, '@·')).toEqual(['@']);
	});

	it('maps a single white pixel to the last char', () => {
		const img = makeImageData(1, 1, [[255, 255, 255]]);
		expect(imageDataToAscii(img, '@·')).toEqual(['·']);
	});

	it('treats fully transparent pixels as light (last char)', () => {
		const img = makeImageData(1, 1, [[0, 0, 0, 0]]);
		expect(imageDataToAscii(img, '@·')).toEqual(['·']);
	});

	it('produces one string per grid row', () => {
		const img = makeImageData(2, 2, [
			[0, 0, 0],
			[255, 255, 255],
			[255, 255, 255],
			[0, 0, 0]
		]);
		expect(imageDataToAscii(img, '@·')).toEqual(['@·', '·@']);
	});
});

// ============================================
// imageDataToColoredAscii
// ============================================

describe('imageDataToColoredAscii', () => {
	it('wraps each cell in a span with its quantized color', () => {
		const img = makeImageData(1, 1, [[0, 0, 0]]);
		expect(imageDataToColoredAscii(img, '@', 1, false, 16)).toEqual([
			'<span style="color:rgb(0,0,0)">@</span>'
		]);
	});

	it('renders transparent pixels as &nbsp; without a span', () => {
		const img = makeImageData(1, 1, [[0, 0, 0, 0]]);
		expect(imageDataToColoredAscii(img, '@', 1, false, 16)).toEqual(['&nbsp;']);
	});

	it('compresses consecutive cells with the same quantized color', () => {
		const img = makeImageData(2, 1, [
			[0, 0, 0],
			[0, 0, 0]
		]);
		expect(imageDataToColoredAscii(img, '@', 1, false, 16)).toEqual([
			'<span style="color:rgb(0,0,0)">@@</span>'
		]);
	});

	it('does not merge cells with different quantized colors', () => {
		const img = makeImageData(2, 1, [
			[0, 0, 0],
			[255, 255, 255]
		]);
		expect(imageDataToColoredAscii(img, '@', 1, false, 16)).toEqual([
			'<span style="color:rgb(0,0,0)">@</span><span style="color:rgb(255,255,255)">@</span>'
		]);
	});

	it('inverts colors but keeps the character based on ORIGINAL luminance', () => {
		// Black pixel + inverted=true: color becomes white, but the character
		// still follows the original (dark) luminance → "@".
		const img = makeImageData(1, 1, [[0, 0, 0]]);
		expect(imageDataToColoredAscii(img, '@·', 1, true, 16)).toEqual([
			'<span style="color:rgb(255,255,255)">@</span>'
		]);
	});

	it('escapes HTML-significant characters in the charset', () => {
		// Custom charset containing "<" to verify escapeHtml.
		const img = makeImageData(1, 1, [[0, 0, 0]]);
		const [row] = imageDataToColoredAscii(img, '<', 1, false, 16);

		expect(row).toContain('&lt;');
		expect(row).not.toContain('<span style="color:rgb(0,0,0)"><');
	});

	it('produces one HTML string per grid row', () => {
		const img = makeImageData(1, 2, [
			[0, 0, 0],
			[255, 255, 255]
		]);
		const rows = imageDataToColoredAscii(img, '@', 1, false, 16);
		expect(rows).toHaveLength(2);
	});
});

// ============================================
// CHARSETS sanity
// ============================================

describe('CHARSETS', () => {
	it('every preset is a non-empty string', () => {
		for (const [name, charset] of Object.entries(CHARSETS)) {
			expect(charset.length, `charset "${name}" is empty`).toBeGreaterThan(0);
		}
	});
});
