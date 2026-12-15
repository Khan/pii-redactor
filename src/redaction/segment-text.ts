import {subtractRanges, type Range} from "../formats/ranges";
import type {EntitySpan, Segment} from "./types";

/**
 * Splits the document into plain-text, protected and entity segments for
 * rendering. Spans of excluded entities are left as plain text. Spans must not
 * overlap each other or the protected ranges (sorted and merged).
 */
export function segmentText(
    text: string,
    spans: ReadonlyArray<EntitySpan>,
    excluded: ReadonlySet<string> = new Set(),
    protectedRanges: ReadonlyArray<Range> = [],
): Segment[] {
    const segments: Segment[] = [];
    let cursor = 0;

    const pushText = (end: number) => {
        if (end <= cursor) {
            return;
        }
        let at = cursor;
        for (const piece of subtractRanges({start: cursor, end}, protectedRanges)) {
            if (piece.start > at) {
                segments.push({kind: "protected", text: text.slice(at, piece.start)});
            }
            segments.push({kind: "text", text: text.slice(piece.start, piece.end)});
            at = piece.end;
        }
        if (end > at) {
            segments.push({kind: "protected", text: text.slice(at, end)});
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
            start: span.start,
        });
        cursor = span.end;
    }
    pushText(text.length);
    return segments;
}
