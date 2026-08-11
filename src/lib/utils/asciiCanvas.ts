/**
 * ASCII Engine — Canvas processing utilities.
 *
 * The canvas is created OFFSCREEN (in memory) and never added to the DOM.
 * This keeps the UI clean and avoids layout side effects.
 * All processing happens client-side; nothing is uploaded.
 */

/**
 * Loads an image from a DataURL and resolves when fully decoded.
 */
export function loadImage(dataUrl: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = () => reject(new Error('Failed to decode image'));
		img.src = dataUrl;
	});
}

/**
 * Draws the image onto a hidden canvas scaled to the ASCII grid
 * (columns × rows) and returns the raw pixel data.
 *
 * @param dataUrl    The image as a DataURL (from ImageUploader)
 * @param columns    Number of ASCII columns (grid width)
 * @param charAspect Character aspect ratio (~0.5). Monospace characters
 *                   are roughly twice as tall as they are wide, so we
 *                   halve the row count to keep the ASCII proportional.
 *
 * @returns ImageData with one pixel per ASCII cell
 */
export async function getImageData(
	dataUrl: string,
	columns: number,
	charAspect = 0.5
): Promise<ImageData> {
	const img = await loadImage(dataUrl);

	// Original aspect ratio (height / width)
	const aspect = img.naturalHeight / img.naturalWidth;

	// Grid rows, compensating for character aspect ratio
	const rows = Math.max(1, Math.round(columns * aspect * charAspect));

	// Hidden (offscreen) canvas — never touches the DOM
	const canvas = document.createElement('canvas');
	canvas.width = columns;
	canvas.height = rows;

	// willReadFrequently hints the browser to optimize for getImageData
	const ctx = canvas.getContext('2d', { willReadFrequently: true });
	if (!ctx) {
		throw new Error('Canvas 2D context not available');
	}

	// Draw the image scaled down to the ASCII grid
	ctx.drawImage(img, 0, 0, columns, rows);

	// Read every pixel of the grid
	return ctx.getImageData(0, 0, columns, rows);
}
