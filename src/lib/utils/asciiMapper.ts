/**
 * ASCII Engine — RGB to character mapping.
 *
 * Converts each pixel's brightness (luminance) into an ASCII character.
 * Dense characters (@, %) represent dark pixels; sparse characters (., space)
 * represent light pixels. This is the monochrome core of the engine.
 * Color preservation is added in Issue #18.
 */
/** Default character ramp, ordered from darkest (dense) to lightest (sparse). */
export const DEFAULT_CHARSET = '█';

/** Preset character sets the user can choose from. */
export const CHARSETS: Record<string, string> = {
	default: '@%#*+=-:·',
	detailed: '@%B#M*+=;:·',
	blocks: '█▓▒░',
	binary: '10',
	minimal: '@·',
	solid: '█'
};

/**
 * Computes perceived brightness (luminance) of an RGB pixel.
 * Uses the standard ITU-R BT.601 luma coefficients, which weight
 * green highest because the human eye is most sensitive to it.
 *
 * @returns brightness in [0, 255]
 */
export function computeBrightness(r: number, g: number, b: number): number {
	return 0.299 * r + 0.587 * g + 0.114 * b;
}

/**
 * Adjusts brightness around the mid-point (128) by a contrast factor.
 * contrast = 1 → no change; < 1 → flatter; > 1 → more separation.
 */
export function applyContrast(brightness: number, contrast: number): number {
	const adjusted = (brightness - 128) * contrast + 128;
	return Math.min(255, Math.max(0, adjusted));
}

/**
 * Maps a brightness value [0, 255] to a character from the charset,
 * applying contrast first.
 */
export function brightnessToChar(
	brightness: number,
	charset = DEFAULT_CHARSET,
	contrast = 1
): string {
	const adjusted = applyContrast(brightness, contrast);
	const normalized = Math.min(1, Math.max(0, adjusted / 255));
	const index = Math.round(normalized * (charset.length - 1));
	return charset[index];
}

/**
 * Convenience: RGB -> character in one call (with contrast).
 */
export function pixelToChar(
	r: number,
	g: number,
	b: number,
	charset = DEFAULT_CHARSET,
	contrast = 1
): string {
	return brightnessToChar(computeBrightness(r, g, b), charset, contrast);
}

/**
 * Converts a full ImageData grid into an array of ASCII rows.
 * Transparent pixels (alpha = 0) are treated as light (background).
 *
 * @returns array of strings, one per row (length = grid height)
 */
export function imageDataToAscii(imageData: ImageData, charset = DEFAULT_CHARSET): string[] {
	const { data, width, height } = imageData;
	const lightChar = charset[charset.length - 1];
	const rows: string[] = [];

	for (let y = 0; y < height; y++) {
		let line = '';
		for (let x = 0; x < width; x++) {
			const i = (y * width + x) * 4;
			const alpha = data[i + 3];

			// Fully transparent pixel -> background (light char)
			if (alpha === 0) {
				line += lightChar;
				continue;
			}

			line += pixelToChar(data[i], data[i + 1], data[i + 2], charset);
		}
		rows.push(line);
	}

	return rows;
}

/**
 * Escapes a character so it is safe to embed in HTML.
 * Needed because we build HTML strings rendered via {@html}.
 */
function escapeHtml(char: string): string {
	switch (char) {
		case '&':
			return '&amp;';
		case '<':
			return '&lt;';
		case '>':
			return '&gt;';
		case '"':
			return '&quot;';
		case "'":
			return '&#39;';
		default:
			return char;
	}
}

/**
 * Quantizes a single color channel (0-255) to a fixed number of levels.
 * With levels=16, output is one of 16 discrete values (step = 17).
 *
 * More levels = more fidelity, less compression.
 * Fewer levels = more compression, more banding.
 *
 * 16 levels (4 bits per channel) is a good balance: 4096 possible colors,
 * visually indistinguishable from full 24-bit for most imagery,
 * and enough compression to achieve ~70-80% size reduction.
 */
export function quantizeChannel(value: number, levels = 16): number {
	const step = 255 / (levels - 1);
	return Math.round(value / step) * step;
}

/**
 * Groups consecutive characters with the same color into a single span.
 * This is run-length encoding for HTML: reduces ~2800 spans to ~500-800.
 *
 * @param spans Array of { char, color } objects
 * @returns Array of { text, color } with runs merged
 */
function compressRuns(
	spans: Array<{ char: string; color: string | null }>
): Array<{ text: string; color: string | null }> {
	const runs: Array<{ text: string; color: string | null }> = [];

	for (const span of spans) {
		const lastRun = runs[runs.length - 1];

		if (lastRun && lastRun.color === span.color) {
			// Same color: append to existing run
			lastRun.text += span.char;
		} else {
			// New color: start new run
			runs.push({ text: span.char, color: span.color });
		}
	}

	return runs;
}

/**
 * Converts an ImageData grid into rows of COLORED ASCII HTML.
 * Each character is wrapped in a <span> carrying its original RGB color,
 * with run-length compression to reduce HTML size.
 *
 * Transparent pixels (alpha = 0) become non-breaking spaces (no span),
 * which survive the DOMParser round-trip without collapsing.
 *
 * @returns array of HTML strings, one per row
 */
export function imageDataToColoredAscii(
	imageData: ImageData,
	charset = DEFAULT_CHARSET,
	contrast = 1,
	inverted = false,
	colorLevels = 16
): string[] {
	const { data, width, height } = imageData;
	const rows: string[] = [];

	for (let y = 0; y < height; y++) {
		const spans: Array<{ char: string; color: string | null }> = [];

		for (let x = 0; x < width; x++) {
			const i = (y * width + x) * 4;
			const r = data[i];
			const g = data[i + 1];
			const b = data[i + 2];
			const a = data[i + 3];

			if (a === 0) {
				spans.push({ char: '&nbsp;', color: null });
				continue;
			}

			// Apply inversion, then quantize so nearby colors collapse
			const cr = quantizeChannel(inverted ? invertChannel(r) : r, colorLevels);
			const cg = quantizeChannel(inverted ? invertChannel(g) : g, colorLevels);
			const cb = quantizeChannel(inverted ? invertChannel(b) : b, colorLevels);

			// Character shape is based on ORIGINAL luminance (before quantization)
			// so the ASCII "silhouette" doesn't change when color levels change.
			const char = escapeHtml(pixelToChar(r, g, b, charset, contrast));
			const color = `rgb(${cr},${cg},${cb})`;

			spans.push({ char, color });
		}

		const runs = compressRuns(spans);

		let line = '';
		for (const run of runs) {
			if (run.color === null) {
				line += run.text;
			} else {
				line += `<span style="color:${run.color}">${run.text}</span>`;
			}
		}

		rows.push(line);
	}

	return rows;
}

/**
 * Inverts a single color channel (0-255).
 * 255 - value, per the original spec.
 */
export function invertChannel(value: number): number {
	return 255 - value;
}
