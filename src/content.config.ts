import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const products = defineCollection({
	// Usamos glob loader para cargar el index.md dentro de cada carpeta de producto
	loader: glob({ pattern: "**/index.md", base: "./src/content/products" }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			price: z.number().optional(),
			category: z.enum(["Repostería", "Chocolates", "Gomas", "Aromáticas", "Especiales"]),
			luxury_score: z.number().min(0).max(10).default(5),
			image: image(),
			isFeatured: z.boolean().default(false),
			inStock: z.boolean().default(true),
			draft: z.boolean().default(false),
			potency: z.string().optional(),
			servings: z.string().optional(),
			presentations: z
				.array(
					z.object({
						label: z.string(),
						price: z.number(),
						detail: z.string().optional()
					})
				)
				.optional(),
			flavorProposal: z
				.object({
					mode: z.string(),
					note: z.string(),
					options: z
						.array(
							z.object({
								id: z.string().optional(),
								name: z.string(),
								notes: z.string(),
								tag: z.string().optional()
							})
						)
						.min(1)
				})
				.optional()
		})
});

const blog = defineCollection({
	loader: glob({ pattern: "**/[^_]*.md", base: "./src/content/blog" }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			pubDate: z.coerce.date(),
			author: z.string().default("Criterios Team"),
			image: image(),
			tags: z.array(z.string()).default(["Concientización"]),
			draft: z.boolean().default(false)
		})
});

export const collections = {
	products: products,
	blog: blog
};
