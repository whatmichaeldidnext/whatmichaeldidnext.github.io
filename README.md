# Professional Portfolio

An interactive, graph-driven professional portfolio built with Astro.

Rather than presenting a traditional CV, this project explores the concept of an **Explorable Professional Profile**—allowing visitors to navigate projects, skills, domains, tools, and experiences through an interconnected knowledge graph.

The goal is to better communicate the breadth of experience that cannot easily be captured within a conventional résumé, providing evidence-based case studies, contextual relationships, and a richer understanding of professional interests, capabilities, and ongoing development.

## Technology

* Astro
* Cytoscape.js
* FCoSE Layout
* JavaScript
* CSS Variables
* JSON-driven content model

## Running Locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## Content model

Content lives as per-record JSON under `src/content/`, one file per record, in nine collections:
`projects`, `organisations`, `domains`, `skills`, `technologies`, `tools`, `thinking`, `artifacts`
and `qualifications`. Records cross-reference each other by `id`, and those references are what the
experience graph is built from.

Every collection must be registered in `src/content.config.ts`. An unregistered collection fails
silently — `getCollection` returns an empty array, the records never reach the graph, and the build
still succeeds.

Validate every reference before committing:

```bash
node scripts/validate-content.mjs
```

It reads the collection directories directly and exits non-zero on a dangling reference, a duplicate
`id` or malformed JSON.

## Deployment

Built and deployed to GitHub Pages by `.github/workflows/deploy.yml` on push to `main`. The custom
domain is `whatmichaeldidnext.co.uk`; DNS is managed in Cloudflare and the Pages custom domain is set
in repository settings. Because deployment runs from a workflow rather than a branch, the repository
settings field governs the domain — `public/CNAME` is kept in version control alongside it.

## Project Status

Live. Current focus:

* Clearing the remaining items in the fix inventory
* Open Graph image and touch icon
* Graph readability at default zoom
