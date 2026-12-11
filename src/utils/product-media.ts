import type { ImageMetadata } from "astro";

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
	"/src/content/products/*/assets/*.webp",
	{ eager: true }
);

const productVideos = import.meta.glob<string>("/src/content/products/*/assets/*.mp4", {
	query: "?url",
	import: "default",
	eager: true
});

/**
 * Extracts `<productId>` and `<fileName>` from `/src/content/products/<id>/assets/<fileName>`.
 */
function parseAssetPath(assetPath: string): { productId: string; fileName: string } | null {
	const match = assetPath.match(/\/src\/content\/products\/([^/]+)\/assets\/([^/]+)$/);
	if (!match) return null;
	return { productId: match[1], fileName: match[2] };
}

/**
 * Resolves and sorts all co-located images and videos for a given product.
 * Order: `cover.webp` first, numbered `.webp` images naturally, then `.mp4` videos naturally.
 */
export function getProductMedia(productId: string, productTitle: string): ProductMediaItem[] {
	const images: Array<{ fileName: string; src: ImageMetadata }> = [];
	for (const [assetPath, mod] of Object.entries(productImages)) {
		const parsed = parseAssetPath(assetPath);
		if (!parsed || parsed.productId !== productId) continue;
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
		if (!parsed || parsed.productId !== productId) continue;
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
