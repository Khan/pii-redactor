import type {EntitySpan, Segment} from "./types";

/**
 * Splits the document into plain-text and entity segments for rendering.
 * Spans of excluded entities are left as plain text. Spans must not overlap.
 */
export function segmentText(
    text: string,
    spans: ReadonlyArray<EntitySpan>,
    excluded: ReadonlySet<string> = new Set(),
): Segment[] {
    const segments: Segment[] = [];
    let cursor = 0;

    const pushText = (end: number) => {
        if (end > cursor) {
            segments.push({kind: "text", text: text.slice(cursor, end)});
        }
    };

    for (const span of spans) {
        if (excluded.has(span.entityId) || span.start < cursor) {
            continue;
        }
        pushText(span.start);
        segments.push({
            kind: "entity",
            text: text.slice(span.start, span.end),
            entityId: span.entityId,
        });
        cursor = span.end;
    }
    pushText(text.length);
    return segments;
}
