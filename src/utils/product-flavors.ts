import type { FlavorOption } from "@components/ui/ProductFlavors.astro";

/**
 * Flavor option shape as defined in the products content collection schema.
 */
export interface ProductFlavorOption extends FlavorOption {
	/** Optional stable identifier used by `ACTIVE_PRODUCT_FLAVORS`. */
	id?: string;
}

/**
 * Flavor proposal shape matching `src/content.config.ts`.
 */
export interface ProductFlavorProposal {
	mode: string;
	note: string;
	options: ProductFlavorOption[];
}

/**
 * Converts a flavor identifier or display name into a normalized lowercase slug.
 * Strips diacritics and replaces non-alphanumeric runs with single hyphens.
 */
export function resolveFlavorId(option: Pick<ProductFlavorOption, "id" | "name">): string {
	const raw = option.id?.trim() ? option.id : option.name;
	return raw
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

/**
 * Parses `ACTIVE_PRODUCT_FLAVORS` into a map of `productId -> ordered flavor IDs`.
 * Expected format: `productA:flavor1,flavor2;productB:flavor3`.
 */
export function parseActiveProductFlavors(raw?: string): Map<string, string[]> {
	const result = new Map<string, string[]>();
	if (!raw?.trim()) return result;

	for (const entry of raw.split(";")) {
		const trimmedEntry = entry.trim();
		if (!trimmedEntry) continue;

		const separatorIndex = trimmedEntry.indexOf(":");
		if (separatorIndex === -1) continue;

		const productId = trimmedEntry.slice(0, separatorIndex).trim().toLowerCase();
		const flavorIdsRaw = trimmedEntry.slice(separatorIndex + 1);
		if (!productId || !flavorIdsRaw.trim()) continue;

		const flavorIds = flavorIdsRaw
			.split(",")
			.map((id) => resolveFlavorId({ name: id }))
			.filter(Boolean);

		if (flavorIds.length > 0) {
			result.set(productId, flavorIds);
		}
	}

	return result;
}

/**
 * Resolves the active flavor options for a product.
 * Only flavors defined in the product's markdown file can be activated via env var;
 * adding a brand-new flavor still requires adding it in code/content.
 *
 * When a product is listed in `ACTIVE_PRODUCT_FLAVORS` and at least one ID matches,
 * returns only those flavors in the order configured by the env var.
 * Otherwise falls back to all options defined in the product.
 */
export function getActiveFlavors(
	productId: string,
	flavorProposal?: ProductFlavorProposal,
	rawOverride?: string
): ProductFlavorOption[] {
	if (!flavorProposal?.options.length) return [];

	const raw = rawOverride !== undefined ? rawOverride : import.meta.env.ACTIVE_PRODUCT_FLAVORS;
	const overrides = parseActiveProductFlavors(raw);
	const requestedIds = overrides.get(productId.trim().toLowerCase());

	if (!requestedIds?.length) return flavorProposal.options;

	const optionsById = new Map<string, ProductFlavorOption>();
	for (const option of flavorProposal.options) {
		optionsById.set(resolveFlavorId(option), option);
	}

	const matched: ProductFlavorOption[] = [];
	const seen = new Set<string>();
	for (const id of requestedIds) {
		if (seen.has(id)) continue;
		const option = optionsById.get(id);
		if (option) {
			seen.add(id);
			matched.push(option);
		}
	}

	return matched.length > 0 ? matched : flavorProposal.options;
}
