import fs from "node:fs";
import path from "node:path";

/**
 * Validates every reference between content records.
 *
 * Reads the per-collection directories under src/content, which are what Astro
 * actually builds from. (It previously read aggregate src/content/*.json index
 * files, which were migration leftovers and had drifted months out of date, so
 * the check was passing against content the site never rendered.)
 */

const CONTENT = "src/content";
const COLLECTIONS = [
    "projects",
    "domains",
    "skills",
    "technologies",
    "tools",
    "thinking",
    "artifacts",
    "qualifications",
    "organisations",
];

/** Reference field on a record -> collection it must resolve into. */
const FIELD_TO_COLLECTION = {
    domains: "domains",
    skills: "skills",
    technologies: "technologies",
    tools: "tools",
    thinking: "thinking",
    artifacts: "artifacts",
    qualifications: "qualifications",
    relatedProjects: "projects",
    dependsOn: "projects",
    relatedDomains: "domains",
    relatedSkills: "skills",
    relatedTechnologies: "technologies",
    relatedTools: "tools",
};

const errors = [];

function readCollection(name) {
    const dir = path.join(CONTENT, name);
    if (!fs.existsSync(dir)) {
        errors.push(`Missing collection directory: ${dir}`);
        return [];
    }
    return fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(".json"))
        .map((f) => {
            const file = path.join(dir, f);
            try {
                return { file, data: JSON.parse(fs.readFileSync(file, "utf8")) };
            } catch (err) {
                errors.push(`${file}: invalid JSON — ${err.message}`);
                return null;
            }
        })
        .filter(Boolean);
}

const records = {};
const ids = {};

for (const name of COLLECTIONS) {
    records[name] = readCollection(name);
    ids[name] = new Set();
    for (const { file, data } of records[name]) {
        if (!data.id) {
            errors.push(`${file}: record has no id`);
            continue;
        }
        if (ids[name].has(data.id)) {
            errors.push(`${file}: duplicate id "${data.id}" in ${name}`);
        }
        ids[name].add(data.id);
    }
}

for (const name of COLLECTIONS) {
    for (const { file, data } of records[name]) {
        for (const [field, target] of Object.entries(FIELD_TO_COLLECTION)) {
            const refs = data[field];
            if (!Array.isArray(refs)) continue;
            for (const ref of refs) {
                if (!ids[target].has(ref)) {
                    errors.push(`${file}: ${field} -> ${target}/${ref} does not exist`);
                }
            }
        }

        if (name === "artifacts" && !data.claim) {
            errors.push(
                `${file}: artefact has no claim. Say what it changed or who still uses it, ` +
                `or move it to the project's deliverySet.`
            );
        }

        if (name !== "projects") continue;

        const employerId = data.employer?.id;
        if (employerId && !ids.organisations.has(employerId)) {
            errors.push(`${file}: employer -> organisations/${employerId} does not exist`);
        }
        if (data.parentProject && !ids.projects.has(data.parentProject)) {
            errors.push(`${file}: parentProject -> projects/${data.parentProject} does not exist`);
        }
    }
}

const counts = COLLECTIONS.map((c) => `${c} ${ids[c].size}`).join(", ");
console.log(`Content: ${counts}`);

if (errors.length) {
    console.error(`\n${errors.length} content error(s):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
}

console.log("All content references resolve.");
