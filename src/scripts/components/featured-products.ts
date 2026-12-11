import { animations } from "@utils/animations";

/**
 * Reveals the featured products grid with a short GPU-composited stagger.
 */
export const initFeaturedProducts = () => {
	animations.reveal(".js-product-item", {
		stagger: 0.07,
		y: 20,
		duration: 0.45,
		scrollTrigger: {
			trigger: ".js-featured-grid",
			start: "top 85%"
		}
	});
};

if (typeof window !== "undefined") {
	initFeaturedProducts();
	document.addEventListener("astro:after-swap", initFeaturedProducts);
}
