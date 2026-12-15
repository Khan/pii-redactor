import {labelDisplayName, labelOrder} from "../pii/labels";
import type {Entity} from "./types";

/** Suffix of the key map saved next to a redacted file. */
export const KEY_MAP_SUFFIX = ".⚠️CAUTION-PII.map.md";

/** Makes a value safe inside a Markdown table cell. */
function cell(value: string): string {
    return value
        .replace(/\\/g, "\\\\")
        .replace(/\|/g, "\\|")
        .replace(/\r?\n|\r/g, "<br>");
}

/**
 * A Markdown table mapping each tag in the redacted file back to the value
 * it replaced. It holds the PII itself, so it says so at the top.
 */
export function buildKeyMap(
    redactedFileName: string,
    entities: ReadonlyArray<Entity>,
    excluded: ReadonlySet<string>,
): string {
    const rows = entities
        .filter((entity) => !excluded.has(entity.id))
        .sort((a, b) => labelOrder(a.label) - labelOrder(b.label) || a.tag.localeCompare(b.tag));
    return [
        `# Redaction key for ${cell(redactedFileName)}`,
        "",
        "> **Caution: this file contains the personal information that was redacted.**",
        "> Anyone with it can undo the redaction. Don't share it along with the",
        "> redacted file; store it securely or delete it when you no longer need it.",
        "",
        "| Key | Original value | Type | Occurrences |",
        "| --- | --- | --- | ---: |",
        ...rows.map(
            (entity) =>
                `| \`${entity.tag}\` | ${cell(entity.value)} | ${cell(labelDisplayName(entity.label))} | ${entity.count} |`,
        ),
        "",
    ].join("\n");
}
