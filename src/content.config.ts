import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/**
 * Helpers
 */

const visibility = z
	.enum(["public", "private", "restricted", "redacted", "summary"])
	.optional()
	.default("public");

const completionStatus = z.enum([
	"Completed",
	"In Progress",
	"In Planning",
	"Not Started",
]);

const lifecycleStatus = z.enum([
	"planned",
	"active",
	"completed",
	"archived",
]);

/**
 * Accepts:
 * - undefined
 * - null
 * - ""
 * - "single-value"
 * - ["multiple", "values"]
 *
 * Always returns string[]
 */
const stringArray = z.preprocess(
	(value) => {
		if (value === undefined || value === null || value === "") return [];
		if (Array.isArray(value)) return value;
		if (typeof value === "string") return [value];
		return value;
	},
	z.array(z.string())
);

/**
 * Useful for optional date fields coming from CMS.
 * Prevents null / empty string from failing z.coerce.date().
 */
const optionalDate = z.preprocess(
	(value) => {
		if (value === undefined || value === null || value === "") return undefined;
		return value;
	},
	z.coerce.date().optional()
);

const optionalString = z.preprocess(
	(value) => {
		if (value === undefined || value === null || value === "") return undefined;
		return value;
	},
	z.string().optional()
);

/**
 * Base schemas
 */

const baseEntity = z.object({
	id: z.string(),
	slug: optionalString,
	name: optionalString,
	title: optionalString,
	description: optionalString,
	featured: z.boolean().optional().default(false),
	visibility,
	tags: stringArray,
});

/**
 * Use this for collections where `category` is now a multiselect.
 *
 * The CMS field can still be called `category`,
 * but the saved value should now be:
 *
 * category: ["mindset", "strategy"]
 */
const categorizableEntity = baseEntity.extend({
	category: stringArray,
});

/**
 * Projects
 */

const projects = defineCollection({
	loader: glob({
		base: "./src/content/projects",
		pattern: "**/*.json",
	}),
	schema: z.object({
		id: z.string(),
		title: z.string(),
		slug: optionalString,

		parentProject: optionalString,

		compStatus: completionStatus.optional(),
		status: lifecycleStatus.optional().default("active"),

		summary: optionalString,
		context: optionalString,
		challenge: optionalString,
		approach: optionalString,
		outcome: optionalString,
		lessons: optionalString,

		role: stringArray,

		impact: z
			.object({
				whyItMattered: optionalString,
				publicValue: stringArray,
				organisationalValue: stringArray,
				stakeholders: stringArray,
			})
			.optional(),

		from: optionalDate,
		to: optionalDate,

		featured: z.boolean().optional().default(false),
		visibility,

		employer: z
			.object({
				id: optionalString,
				relationship: optionalString,
				roleTitle: optionalString,
			})
			.optional(),

		domains: stringArray,
		skills: stringArray,
		technologies: stringArray,
		tools: stringArray,
		thinking: stringArray,
		artifacts: stringArray,
		/* Routine delivery paperwork: named on the project, not modelled as nodes. */
		deliverySet: stringArray,
		qualifications: stringArray,
		relatedProjects: stringArray,

		links: z
			.array(
				z.object({
					label: optionalString,
					url: optionalString,
					type: optionalString,
				})
			)
			.optional()
			.default([]),
	}),
});

/**
 * Categorizable JSON collections
 */

const domains = defineCollection({
	loader: glob({
		base: "./src/content/domains",
		pattern: "**/*.json",
	}),
	schema: categorizableEntity,
});

const skills = defineCollection({
	loader: glob({
		base: "./src/content/skills",
		pattern: "**/*.json",
	}),
	schema: categorizableEntity,
});

const tools = defineCollection({
	loader: glob({
		base: "./src/content/tools",
		pattern: "**/*.json",
	}),
	schema: categorizableEntity.extend({
		vendor: optionalString,
		homepage: optionalString,
	}),
});

const thinking = defineCollection({
	loader: glob({
		base: "./src/content/thinking",
		pattern: "**/*.json",
	}),
	schema: categorizableEntity,
});

/**
 * Non-multiselect entity collections
 */

const technologies = defineCollection({
	loader: glob({
		base: "./src/content/technologies",
		pattern: "**/*.json",
	}),
	schema: baseEntity.extend({
		category: optionalString,
	}),
});

const organisations = defineCollection({
	loader: glob({
		base: "./src/content/organisations",
		pattern: "**/*.json",
	}),
	schema: baseEntity.extend({
		category: optionalString,
		website: optionalString,
		logo: optionalString,
		location: optionalString,
		from: optionalDate,
		to: optionalDate,
		relationship: optionalString,
		role: optionalString,
	}),
});

/**
 * CV statements
 *
 * The reusable statement library. Each statement is evidence-backed and tagged
 * to the role archetypes it serves, so /cv can assemble a tailored CV from them.
 */

const statements = defineCollection({
	loader: glob({ base: "./src/content/statements", pattern: "**/*.json" }),
	schema: z.object({
		id: optionalString,
		employer: optionalString,
		statement: z.string(),
		archetypes: z.array(z.number()).optional().default([]),
		rank: z.number().optional().default(99),
		relatedProjects: stringArray,
	}),
});

/**
 * Role archetypes
 */

const archetypes = defineCollection({
	loader: glob({ base: "./src/content/archetypes", pattern: "**/*.json" }),
	schema: z.object({
		id: optionalString,
		number: z.number(),
		name: z.string(),
		slug: optionalString,
		summary: optionalString,
		leadWith: optionalString,
	}),
});

/**
 * Artefacts
 *
 * Deliverables that changed something or are still in use. Most cannot be
 * published, so an artefact is listed by name, by what it changed, and by its
 * visibility, rather than by link. Routine delivery paperwork is not an
 * artefact: it lives on the project as deliverySet.
 */

const artifacts = defineCollection({
	loader: glob({
		base: "./src/content/artifacts",
		pattern: "**/*.json",
	}),
	schema: baseEntity.extend({
		type: optionalString,
		status: optionalString,
		url: optionalString,
		/*
		 * What this changed, or who still uses it. Required: an artefact that
		 * cannot answer that is an inventory entry, not evidence of anything,
		 * and belongs in a project's deliverySet instead.
		 */
		claim: z.string().min(1),
	}),
});

/**
 * Qualifications
 */

const qualifications = defineCollection({
	loader: glob({
		base: "./src/content/qualifications",
		pattern: "**/*.json",
	}),
	schema: baseEntity.extend({
		awardingBody: optionalString,
		level: optionalString,
		awarded: optionalString,
		expires: optionalString,
		current: z.boolean().optional().default(false),
		relatedSkills: stringArray,
		relatedDomains: stringArray,
	}),
});

/**
 * Blog
 */

const blog = defineCollection({
	loader: glob({
		base: "./src/content/blog",
		pattern: "**/*.{md,mdx}",
	}),
	schema: z.object({
		title: z.string(),
		slug: optionalString,
		summary: optionalString,

		published: optionalDate,
		updated: optionalDate,

		featured: z.boolean().optional().default(false),
		visibility,

		category: stringArray,

		relatedProjects: stringArray,
		relatedDomains: stringArray,
		relatedSkills: stringArray,
		relatedTechnologies: stringArray,
		relatedTools: stringArray,
		relatedEvidence: stringArray,

		tags: stringArray,
	}),
});

export const collections = {
	blog,
	projects,
	domains,
	skills,
	technologies,
	tools,
	thinking,
	organisations,
	artifacts,
	qualifications,
	statements,
	archetypes,
};