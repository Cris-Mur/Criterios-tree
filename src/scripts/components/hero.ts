import { animations } from "@utils/animations";
import { gsap } from "gsap";

/**
 * Orchestrates the Hero section animations using GPU-composited transforms and opacity only.
 * Respects `prefers-reduced-motion` and pauses idle rotation when scrolled out of the hero header.
 */
export const initHero = () => {
	const hero = document.querySelector<HTMLElement>(".js-hero-container");
	const heroBg = document.querySelector<HTMLElement>(".js-hero-bg");
	const logoContainer = document.querySelector<HTMLElement>(".js-hero-logo-container");
	const logoImg = document.querySelector<HTMLElement>(".hero-logo-wrapper img");
	const textElements = [".js-hero-title", ".js-hero-subtitle", ".js-hero-actions"];

	if (!hero || !heroBg || !logoContainer || !logoImg || hero.dataset.heroInit === "true") {
		return;
	}
	hero.dataset.heroInit = "true";

	const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	if (prefersReducedMotion) {
		gsap.set(logoContainer, { opacity: 1, y: 0, x: 0, scale: 1 });
		gsap.set(heroBg, { scale: 1.05, xPercent: 0, yPercent: 0 });
		gsap.set(logoImg, { rotationY: 0 });
		gsap.set(textElements, { opacity: 1, y: 0 });
		return;
	}

	const isMobile = window.innerWidth <= 768;

	const idleRotation = gsap.to(logoImg, {
		rotationY: 360,
		duration: 4.5,
		repeat: -1,
		ease: "none",
		force3D: true
	});

	gsap.set(logoContainer, {
		opacity: 0.45,
		y: "24dvh",
		x: isMobile ? "0vw" : "-22vw",
		scale: 0.85,
		force3D: true
	});

	gsap.set(heroBg, {
		scale: isMobile ? 1.55 : 1.7,
		yPercent: isMobile ? 2 : 8,
		force3D: true
	});

	const tl = animations.createScrollTimeline(hero, {
		scrollTrigger: {
			onUpdate: (self) => {
				if (self.progress > 0.02) {
					idleRotation.pause();
				} else {
					idleRotation.play();
				}
			},
			onLeave: () => idleRotation.pause(),
			onEnterBack: (self) => {
				if (self.progress <= 0.02) {
					idleRotation.play();
				}
			}
		}
	});

	tl.to(
		heroBg,
		{
			scale: isMobile ? 1.25 : 1.12,
			xPercent: isMobile ? 0 : -4,
			yPercent: 0,
			ease: "none",
			duration: 1,
			force3D: true
		},
		0
	);

	tl.to(
		logoContainer,
		{
			y: "0dvh",
			x: "0vw",
			scale: isMobile ? 1.15 : 1.32,
			opacity: 1,
			duration: 1,
			force3D: true
		},
		0
	);

	tl.to(
		logoImg,
		{
			rotationY: 0,
			duration: 0.5,
			ease: "power2.out",
			force3D: true
		},
		0
	);

	tl.to(
		textElements,
		{
			opacity: 1,
			y: 0,
			stagger: 0.12,
			duration: 0.5,
			force3D: true
		},
		"-=0.4"
	);
};

if (typeof window !== "undefined") {
	initHero();
	document.addEventListener("astro:after-swap", initHero);
}
