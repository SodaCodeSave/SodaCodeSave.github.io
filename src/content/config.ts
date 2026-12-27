import { defineCollection, z } from "astro:content";

const postsCollection = defineCollection({
	schema: z.object({
		title: z.string(),
		published: z.date(),
		updated: z.date().optional(),
		draft: z.boolean().optional().default(false),
		description: z.string().optional().default(""),
		image: z.string().optional().default(""),
		coverFit: z.enum(["contain", "cover"]).optional().default("contain"),
		coverAdaptive: z.boolean().optional().default(false),
		coverBackground: z
			.string()
			.regex(/^(?:#[0-9a-fA-F]{6})?$/, "Use #RRGGBB or leave empty")
			.optional()
			.default(""),
		tags: z.array(z.string()).optional().default([]),
		category: z.string().optional().nullable().default(""),
		lang: z.string().optional().default(""),
		// AI translations are separate entries but not separate Chinese articles.
		translationOf: z.string().optional(),
		translationLocale: z.enum(["en", "zh-tw", "ja"]).optional(),
		translationModel: z.string().optional(),
		translationRequestedModel: z.string().optional(),
		translationModelReported: z.boolean().optional(),
		translationSourceSha: z
			.string()
			.regex(/^[a-f0-9]{64}$/i)
			.optional(),
		// Optional editorial metadata. An empty value means no status was assigned.
		freshness: z
			.enum(["", "current", "review", "outdated"])
			.optional()
			.default(""),
		lastVerified: z
			.union([z.string(), z.date()])
			.optional()
			.transform((value) =>
				value instanceof Date
					? value.toISOString().slice(0, 10)
					: (value ?? ""),
			)
			.pipe(
				z
					.string()
					.refine(
						(value) =>
							value === "" ||
							(/^\d{4}-\d{2}-\d{2}$/.test(value) &&
								!Number.isNaN(Date.parse(value)) &&
								new Date(value).toISOString().slice(0, 10) === value),
						"Use YYYY-MM-DD",
					),
			),
		applicableVersion: z.string().optional().default(""),
		updateHistory: z.string().optional().default(""),

		/* For internal use */
		prevTitle: z.string().default(""),
		prevSlug: z.string().default(""),
		nextTitle: z.string().default(""),
		nextSlug: z.string().default(""),
	}),
});
const notesCollection = defineCollection({
	schema: z.object({
		title: z.string().optional().default(""),
		published: z.date(),
		draft: z.boolean().optional().default(true),
		tags: z.array(z.string()).optional().default([]),
		image: z.string().optional().default(""),
		imageAlt: z.string().optional().default(""),
	}),
});
const specCollection = defineCollection({
	schema: z.object({}),
});
export const collections = {
	posts: postsCollection,
	spec: specCollection,
	notes: notesCollection,
};
