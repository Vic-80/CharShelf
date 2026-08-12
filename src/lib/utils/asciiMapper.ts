/**
 * ASCII Engine — RGB to character mapping.
 *
 * Converts each pixel's brightness (luminance) into an ASCII character.
 * Dense characters (@, %) represent dark pixels; sparse characters (., space)
 * represent light pixels. This is the monochrome core of the engine.
 * Color preservation is added in Issue #18.
 */
/** Default character ramp, ordered from darkest (dense) to lightest (sparse). */
export const DEFAULT_CHARSET = '@%#*+=-:. ';

/** Preset character sets the user can choose from. */
export const CHARSETS: Record<string, string> = {
	default: '@%#*+=-:. ',
	detailed: '@%#*+=-:., ',
	blocks: '█▓▒░ ',
	binary: '10 ',
	minimal: '@. '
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
 * Converts an ImageData grid into rows of COLORED ASCII HTML.
 * Each character is wrapped in a <span> carrying its original RGB color,
 * producing text-based pixel art.
 *
 * Transparent pixels (alpha = 0) become a plain space (no span) so the
 * container background shows through.
 *
 * NOTE: One <span> per character. This is simple but verbose; run-length
 * grouping of same-color chars (size optimization) is deferred to Issue #22.
 *
 * @returns array of HTML strings, one per row
 */
export function imageDataToColoredAscii(
	imageData: ImageData,
	charset = DEFAULT_CHARSET,
	contrast = 1,
	inverted = false
): string[] {
	const { data, width, height } = imageData;
	const rows: string[] = [];

	for (let y = 0; y < height; y++) {
		let line = '';
		for (let x = 0; x < width; x++) {
			const i = (y * width + x) * 4;
			const r = data[i];
			const g = data[i + 1];
			const b = data[i + 2];
			const a = data[i + 3];

			/// Transparent -> plain space, no span (background shows)
			if (a === 0) {
				line += ' ';
				continue;
			}

			// Character shape stays based on ORIGINAL luminance;
			// only the displayed COLOR is inverted.
			const cr = inverted ? invertChannel(r) : r;
			const cg = inverted ? invertChannel(g) : g;
			const cb = inverted ? invertChannel(b) : b;

			const char = escapeHtml(pixelToChar(r, g, b, charset, contrast));
			line += `<span style="color:rgb(${cr},${cg},${cb})">${char}</span>`;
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
