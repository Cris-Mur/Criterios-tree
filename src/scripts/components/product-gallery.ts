/**
 * Interactive controller for the ProductGallery component.
 * Handles thumbnail clicks, prev/next navigation, keyboard arrows, and video pause on slide change.
 */
export const initProductGalleries = () => {
	const galleries = document.querySelectorAll<HTMLElement>("[data-product-gallery]");

	galleries.forEach((gallery) => {
		if (gallery.dataset.galleryInit === "true") return;
		gallery.dataset.galleryInit = "true";

		const slides = Array.from(gallery.querySelectorAll<HTMLElement>("[data-gallery-slide]"));
		const thumbs = Array.from(gallery.querySelectorAll<HTMLButtonElement>("[data-gallery-thumb]"));
		const prevBtn = gallery.querySelector<HTMLButtonElement>("[data-gallery-prev]");
		const nextBtn = gallery.querySelector<HTMLButtonElement>("[data-gallery-next]");
		const counter = gallery.querySelector<HTMLElement>("[data-gallery-counter]");

		if (slides.length <= 1) return;

		let currentIndex = 0;

		const goTo = (nextIndex: number) => {
			const total = slides.length;
			const targetIndex = ((nextIndex % total) + total) % total;
			if (targetIndex === currentIndex) return;

			const activeSlide = slides[currentIndex];
			activeSlide?.querySelectorAll("video").forEach((vid) => vid.pause());

			slides.forEach((slide, idx) => {
				const isCurrent = idx === targetIndex;
				slide.dataset.active = isCurrent ? "true" : "false";
				slide.setAttribute("aria-hidden", isCurrent ? "false" : "true");
			});

			thumbs.forEach((thumb, idx) => {
				const isCurrent = idx === targetIndex;
				thumb.dataset.active = isCurrent ? "true" : "false";
				thumb.setAttribute("aria-selected", isCurrent ? "true" : "false");
				if (isCurrent) {
					thumb.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
				}
			});

			currentIndex = targetIndex;
			if (counter) {
				counter.textContent = `${currentIndex + 1} / ${total}`;
			}
		};

		thumbs.forEach((thumb, idx) => {
			thumb.addEventListener("click", () => goTo(idx));
		});

		prevBtn?.addEventListener("click", () => goTo(currentIndex - 1));
		nextBtn?.addEventListener("click", () => goTo(currentIndex + 1));

		gallery.addEventListener("keydown", (event: KeyboardEvent) => {
			if (event.key === "ArrowLeft") {
				event.preventDefault();
				goTo(currentIndex - 1);
			} else if (event.key === "ArrowRight") {
				event.preventDefault();
				goTo(currentIndex + 1);
			}
		});
	});
};

if (typeof document !== "undefined") {
	initProductGalleries();
	document.addEventListener("astro:after-swap", initProductGalleries);
}
