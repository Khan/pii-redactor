import {segmentText} from "./segment-text";
import type {Entity, EntitySpan} from "./types";

/**
 * Returns the document with every non-excluded entity occurrence replaced by
 * its tag, e.g. "Call Jane" → "Call [PERSON_001]".
 */
export function applyRedaction(
    text: string,
    spans: ReadonlyArray<EntitySpan>,
    entities: ReadonlyArray<Entity>,
    excluded: ReadonlySet<string> = new Set(),
): string {
    const tags = new Map(entities.map((e) => [e.id, e.tag]));
    return segmentText(text, spans, excluded)
        .map((s) => (s.kind === "entity" ? (tags.get(s.entityId) ?? s.text) : s.text))
        .join("");
}
