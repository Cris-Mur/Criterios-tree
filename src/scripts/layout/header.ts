/**
 * Header scroll state controller.
 * Adds a modifier class when the page scrolls past the threshold.
 */
export const initHeaderScroll = () => {
	const header = document.querySelector<HTMLElement>(".header");
	if (!header || header.dataset.scrollInit === "true") return;
	header.dataset.scrollInit = "true";

	const updateScrollState = () => {
		if (window.scrollY > 50) {
			header.classList.add("header--scrolled");
		} else {
			header.classList.remove("header--scrolled");
		}
	};

	updateScrollState();
	window.addEventListener("scroll", updateScrollState, { passive: true });
};

/**
 * Mobile navigation drawer controller.
 * Handles toggle button state, ARIA attributes, body scroll lock,
 * backdrop/link dismissal, Escape key handling, and desktop resize cleanup.
 */
export const initMobileMenu = () => {
	const header = document.querySelector<HTMLElement>(".header");
	const toggleBtn = document.querySelector<HTMLButtonElement>(".header__menu-toggle");
	const nav = document.querySelector<HTMLElement>(".header__nav");
	const backdrop = document.querySelector<HTMLElement>(".header__backdrop");

	if (!header || !toggleBtn || !nav || toggleBtn.dataset.menuInit === "true") return;
	toggleBtn.dataset.menuInit = "true";

	const openLabel = toggleBtn.dataset.openLabel ?? "Abrir menú de navegación";
	const closeLabel = toggleBtn.dataset.closeLabel ?? "Cerrar menú de navegación";
	const desktopMediaQuery = window.matchMedia("(min-width: 992px)");

	const setMenuOpen = (isOpen: boolean) => {
		header.classList.toggle("header--menu-open", isOpen);
		toggleBtn.setAttribute("aria-expanded", String(isOpen));
		toggleBtn.setAttribute("aria-label", isOpen ? closeLabel : openLabel);
		document.body.classList.toggle("menu-open", isOpen);
	};

	const closeMenu = () => {
		if (!header.classList.contains("header--menu-open")) return;
		setMenuOpen(false);
	};

	toggleBtn.addEventListener("click", () => {
		const isOpen = !header.classList.contains("header--menu-open");
		setMenuOpen(isOpen);
	});

	backdrop?.addEventListener("click", closeMenu);

	nav.querySelectorAll<HTMLAnchorElement>(".header__nav-link").forEach((link) => {
		link.addEventListener("click", closeMenu);
	});

	document.addEventListener("keydown", (event: KeyboardEvent) => {
		if (event.key === "Escape" && header.classList.contains("header--menu-open")) {
			closeMenu();
			toggleBtn.focus();
		}
	});

	desktopMediaQuery.addEventListener("change", (event: MediaQueryListEvent) => {
		if (event.matches) {
			closeMenu();
		}
	});
};

/**
 * Initializes all Header client-side behaviors.
 */
export const initHeader = () => {
	initHeaderScroll();
	initMobileMenu();
};

if (typeof window !== "undefined") {
	initHeader();
	document.addEventListener("astro:after-swap", initHeader);
}
