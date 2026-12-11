/**
 * Interactive selector controller for product flavor and presentation options.
 * Keeps the WhatsApp CTA message synchronized with the user's active selections.
 */
export const initProductDetailSelectors = () => {
	const root = document.querySelector<HTMLElement>("[data-product-detail]");
	if (!root || root.dataset.detailInit === "true") return;
	root.dataset.detailInit = "true";

	const cta = root.querySelector<HTMLAnchorElement>("[data-whatsapp-cta]");
	const productTitle = cta?.dataset.productTitle ?? "";
	const flavorButtons = Array.from(
		root.querySelectorAll<HTMLButtonElement>("[data-flavor-option]")
	);
	const presentationButtons = Array.from(
		root.querySelectorAll<HTMLButtonElement>("[data-presentation-option]")
	);

	let selectedFlavor: string | null = null;
	let selectedPresentation: string | null = null;

	const syncWhatsappLink = () => {
		if (!cta || !productTitle) return;
		const details: string[] = [];
		if (selectedPresentation) details.push(`Presentación: ${selectedPresentation}`);
		if (selectedFlavor) details.push(`Sabor: ${selectedFlavor}`);

		const suffix = details.length > 0 ? ` (${details.join(" · ")})` : "";
		const message = `Hola Criterios! Me interesa el producto: ${productTitle}${suffix}. Quisiera más información.`;
		cta.setAttribute("href", `https://wa.me/573208722922?text=${encodeURIComponent(message)}`);
	};

	flavorButtons.forEach((btn) => {
		btn.addEventListener("click", () => {
			const option = btn.dataset.flavorOption ?? null;
			const isSame = selectedFlavor === option;
			selectedFlavor = isSame ? null : option;

			flavorButtons.forEach((other) => {
				other.setAttribute("aria-pressed", other === btn && !isSame ? "true" : "false");
			});
			syncWhatsappLink();
		});
	});

	presentationButtons.forEach((btn) => {
		btn.addEventListener("click", () => {
			const option = btn.dataset.presentationOption ?? null;
			const isSame = selectedPresentation === option;
			selectedPresentation = isSame ? null : option;

			presentationButtons.forEach((other) => {
				other.setAttribute("aria-pressed", other === btn && !isSame ? "true" : "false");
			});
			syncWhatsappLink();
		});
	});
};

if (typeof document !== "undefined") {
	initProductDetailSelectors();
	document.addEventListener("astro:after-swap", initProductDetailSelectors);
}
