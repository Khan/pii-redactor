import {labelDisplayName, labelOrder} from "../pii/labels";
import type {Entity} from "./types";

/**
 * Suffix of the key map saved next to a redacted file. A CSV has nowhere to
 * put a warning without breaking the table, so the name carries it.
 */
export const KEY_MAP_SUFFIX = ".⚠️CAUTION-PII.map.csv";

/** Byte order mark, so Excel reads the file as UTF-8 and keeps accented names intact. */
const BOM = "﻿";

/** Quotes a CSV field when it holds a comma, quote or line break (RFC 4180). */
function field(value: string | number): string {
    const text = String(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * A CSV mapping each tag in the redacted file back to the value it replaced.
 * It holds the PII itself; its file name says so.
 */
export function buildKeyMap(
    entities: ReadonlyArray<Entity>,
    excluded: ReadonlySet<string>,
): string {
    const rows = entities
        .filter((entity) => !excluded.has(entity.id))
        .sort((a, b) => labelOrder(a.label) - labelOrder(b.label) || a.tag.localeCompare(b.tag))
        .map((entity) => [entity.tag, entity.value, labelDisplayName(entity.label), entity.count]);
    return (
        BOM +
        [["Key", "Original value", "Type", "Occurrences"], ...rows]
            .map((row) => row.map(field).join(","))
            .join("\r\n") +
        "\r\n"
    );
}
