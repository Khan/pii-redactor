import type {Range} from "../formats/ranges";
import {segmentText} from "./segment-text";
import type {Entity, EntitySpan} from "./types";

/**
 * Returns the document with every non-excluded entity occurrence replaced by
 * its tag, e.g. "Call Jane" → "Call [PERSON_001]". An occurrence that is a
 * whole atom (a JSON number) gets its tag in quotes, so the output stays valid.
 */
export function applyRedaction(
    text: string,
    spans: ReadonlyArray<EntitySpan>,
    entities: ReadonlyArray<Entity>,
    excluded: ReadonlySet<string> = new Set(),
    atoms: ReadonlyArray<Range> = [],
): string {
    const tags = new Map(entities.map((e) => [e.id, e.tag]));
    const atomStarts = new Set(atoms.map((a) => a.start));
    return segmentText(text, spans, excluded)
        .map((s) => {
            if (s.kind !== "entity") {
                return s.text;
            }
            const tag = tags.get(s.entityId) ?? s.text;
            return atomStarts.has(s.start) ? `"${tag}"` : tag;
        })
        .join("");
}
