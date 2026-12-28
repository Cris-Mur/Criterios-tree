import type { ImageMetadata } from "astro";

/** Default media category corresponding to files placed directly in `assets/`. */
export const DEFAULT_MEDIA_CATEGORY = "base";

/**
 * Discriminated union representing a single media item inside a product's co-located `assets/` folder.
 */
export type ProductMediaItem =
	| {
			type: "image";
			src: ImageMetadata;
			fileName: string;
			alt: string;
	  }
	| {
			type: "video";
			src: string;
			fileName: string;
			alt: string;
	  };

const productImages = import.meta.glob<{ default: ImageMetadata }>(
	["/src/content/products/*/assets/*.webp", "/src/content/products/*/assets/*/*.webp"],
	{ eager: true }
);

const productVideos = import.meta.glob<string>(
	["/src/content/products/*/assets/*.mp4", "/src/content/products/*/assets/*/*.mp4"],
	{
		query: "?url",
		import: "default",
		eager: true
	}
);

/**
 * Normalizes a media category string for consistent folder matching.
 * Empty or missing values fall back to the default `base` category.
 */
export function normalizeMediaCategory(category?: string): string {
	const normalized = category?.trim().toLowerCase();
	return normalized ? normalized : DEFAULT_MEDIA_CATEGORY;
}

/**
 * Returns the globally active media category configured via `ACTIVE_MEDIA_CATEGORY`.
 */
export function getActiveMediaCategory(): string {
	return normalizeMediaCategory(import.meta.env.ACTIVE_MEDIA_CATEGORY);
}

/**
 * Extracts `<productId>`, `<category>`, and `<fileName>` from:
 * - `/src/content/products/<id>/assets/<fileName>` (category: `"base"`)
 * - `/src/content/products/<id>/assets/<category>/<fileName>`
 */
function parseAssetPath(
	assetPath: string
): { productId: string; category: string; fileName: string } | null {
	const match = assetPath.match(
		/\/src\/content\/products\/([^/]+)\/assets\/(?:([^/]+)\/)?([^/]+)$/
	);
	if (!match) return null;
	return {
		productId: match[1],
		category: normalizeMediaCategory(match[2]),
		fileName: match[3]
	};
}

/**
 * Collects and sorts media items matching a single product and category.
 * Order: `cover.webp` first, numbered `.webp` images naturally, then `.mp4` videos naturally.
 */
function collectMediaItems(
	productId: string,
	productTitle: string,
	category: string
): ProductMediaItem[] {
	const images: Array<{ fileName: string; src: ImageMetadata }> = [];
	for (const [assetPath, mod] of Object.entries(productImages)) {
		const parsed = parseAssetPath(assetPath);
		if (!parsed || parsed.productId !== productId || parsed.category !== category) continue;
		images.push({ fileName: parsed.fileName, src: mod.default });
	}

	images.sort((a, b) => {
		if (a.fileName === "cover.webp") return -1;
		if (b.fileName === "cover.webp") return 1;
		return a.fileName.localeCompare(b.fileName, undefined, { numeric: true });
	});

	const videos: Array<{ fileName: string; src: string }> = [];
	for (const [assetPath, url] of Object.entries(productVideos)) {
		const parsed = parseAssetPath(assetPath);
		if (!parsed || parsed.productId !== productId || parsed.category !== category) continue;
		videos.push({ fileName: parsed.fileName, src: url });
	}

	videos.sort((a, b) => a.fileName.localeCompare(b.fileName, undefined, { numeric: true }));

	const items: ProductMediaItem[] = images.map((img, index) => ({
		type: "image",
		src: img.src,
		fileName: img.fileName,
		alt: index === 0 ? `${productTitle} - Vista principal` : `${productTitle} - Vista ${index + 1}`
	}));

	videos.forEach((vid, index) => {
		items.push({
			type: "video",
			src: vid.src,
			fileName: vid.fileName,
			alt: `${productTitle} - Video ${index + 1}`
		});
	});

	return items;
}

/**
 * Resolves and sorts all co-located images and videos for a given product and category.
 * When `category` is omitted, reads `ACTIVE_MEDIA_CATEGORY`.
 * If the requested category has no files for that product, falls back to `base`.
 */
export function getProductMedia(
	productId: string,
	productTitle: string,
	category?: string
): ProductMediaItem[] {
	const targetCategory =
		category !== undefined ? normalizeMediaCategory(category) : getActiveMediaCategory();
	const items = collectMediaItems(productId, productTitle, targetCategory);

	if (items.length === 0 && targetCategory !== DEFAULT_MEDIA_CATEGORY) {
		return collectMediaItems(productId, productTitle, DEFAULT_MEDIA_CATEGORY);
	}

	return items;
}

/**
 * Resolves the cover image for a product under the active (or specified) category.
 * Uses `cover.webp` (or the first image) from the resolved media list, falling back to `fallbackImage`.
 */
export function getProductCover(
	productId: string,
	productTitle: string,
	fallbackImage: ImageMetadata,
	category?: string
): ImageMetadata {
	const media = getProductMedia(productId, productTitle, category);
	const firstImage = media.find((item) => item.type === "image");
	return firstImage ? firstImage.src : fallbackImage;
}
