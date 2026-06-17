import { createInterface } from "readline";
import { readFileSync, writeFileSync, renameSync, existsSync } from "fs";
import { randomUUID } from "crypto";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const FILES_TO_PROCESS = [
    "package.json",
    ".env",
    "behavior_packs/addon/manifest.json",
    "behavior_packs/addon/texts/en_US.lang",
    "resource_packs/addon/manifest.json",
    "resource_packs/addon/texts/en_US.lang"
];

function ask(rl, question) {
    return new Promise((resolve) => rl.question(question, resolve));
}

async function prompt(rl, label, required = true) {
    let value = "";
    while (!value.trim()) {
        value = await ask(rl, `${label}: `);
        if (!value.trim() && required) {
            console.log("  This field is required.");
        }
    }
    return value.trim();
}

function cleanName(name) {
    // Lowercase, replace spaces with dashes, remove non-alphanum/dash/underscore
    return name
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-_]/g, "");
}

async function main() {
    const rl = createInterface({ input: process.stdin, output: process.stdout });

    console.log("\n=== Minecraft Add-on Setup ===\n");

    const name = await prompt(rl, "Add-on Name        [ADDON-NAME]");

    const description = await prompt(rl, "Add-on Description [ADDON-DESCRIPTION]");
    const author = await prompt(rl, "Add-on Author      [ADDON-AUTHOR]");

    const cleanedName = cleanName(name);

    rl.close();

    const behaviorUUID = randomUUID();
    const resourceUUID = randomUUID();

    console.log("\nGenerated UUIDs:");
    console.log(`  [ADDON-BEHAVIOR-UUID] → ${behaviorUUID}`);
    console.log(`  [ADDON-RESOURCE-UUID] → ${resourceUUID}`);
    console.log(`  [ADDON-RANDOM-UUID]   → unique per occurrence\n`);
    console.log(`Cleaned folder name: ${cleanedName}\n`);

    let totalReplacements = 0;

    for (const relPath of FILES_TO_PROCESS) {
        const filePath = resolve(__dirname, relPath);
        let content;
        try {
            content = readFileSync(filePath, "utf8");
        } catch {
            console.warn(`  Skipped (not found): ${relPath}`);
            continue;
        }
        const original = content;
        content = content.replaceAll("[ADDON-NAME]", name);
        content = content.replaceAll("[ADDON-DESCRIPTION]", description);
        content = content.replaceAll("[ADDON-AUTHOR]", author);
        content = content.replaceAll("[ADDON-BEHAVIOR-UUID]", behaviorUUID);
        content = content.replaceAll("[ADDON-RESOURCE-UUID]", resourceUUID);
        // Each occurrence of [ADDON-RANDOM-UUID] gets its own unique UUID
        while (content.includes("[ADDON-RANDOM-UUID]")) {
            content = content.replace("[ADDON-RANDOM-UUID]", randomUUID());
            totalReplacements++;
        }
        if (content !== original) {
            writeFileSync(filePath, content, "utf8");
            console.log(`  Updated: ${relPath}`);
        } else {
            console.log(`  No changes: ${relPath}`);
        }
    }

    // Rename addon folders
    const bpOld = resolve(__dirname, "behavior_packs", "addon");
    const bpNew = resolve(__dirname, "behavior_packs", cleanedName);
    if (existsSync(bpOld) && !existsSync(bpNew)) {
        try {
            renameSync(bpOld, bpNew);
            console.log(`Renamed: behavior_packs/addon → behavior_packs/${cleanedName}`);
        } catch (e) {
            console.warn(`Failed to rename behavior_packs/addon: ${e.message}`);
        }
    } else if (existsSync(bpNew)) {
        console.warn(`behavior_packs/${cleanedName} already exists, not renamed.`);
    }

    const rpOld = resolve(__dirname, "resource_packs", "addon");
    const rpNew = resolve(__dirname, "resource_packs", cleanedName);
    if (existsSync(rpOld) && !existsSync(rpNew)) {
        try {
            renameSync(rpOld, rpNew);
            console.log(`Renamed: resource_packs/addon → resource_packs/${cleanedName}`);
        } catch (e) {
            console.warn(`Failed to rename resource_packs/addon: ${e.message}`);
        }
    } else if (existsSync(rpNew)) {
        console.warn(`resource_packs/${cleanedName} already exists, not renamed.`);
    }

    console.log("\nSetup complete.");
}

main().catch((err) => {
    console.error("Error:", err.message);
    process.exit(1);
});
