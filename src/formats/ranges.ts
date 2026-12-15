/** A [start, end) range of UTF-16 offsets in the document. */
export type Range = {start: number; end: number};

/**
 * What a format parser reports about a document. Anything not marked is
 * human text: read by the model and redacted where PII is found.
 */
export type Marks = {
    /** Syntax and data that is not text (timestamps, tags, encoded parts):
     *  blanked out before detection and never redacted. */
    hidden: Range[];
    /** Read by the model for context but never redacted, e.g. JSON keys. */
    context: Range[];
    /** Values that must be replaced whole, with the tag written as a quoted
     *  string, e.g. JSON numbers: `20418833` → `"[ID_NUMBER_001]"`. */
    atoms: Range[];
};

export const emptyMarks = (): Marks => ({hidden: [], context: [], atoms: []});

/** Sorts ranges and joins overlapping or touching ones. Drops empty ranges. */
export function mergeRanges(ranges: ReadonlyArray<Range>): Range[] {
    const sorted = ranges.filter((r) => r.end > r.start).sort((a, b) => a.start - b.start);
    const merged: Range[] = [];
    for (const range of sorted) {
        const last = merged[merged.length - 1];
        if (last && range.start <= last.end) {
            last.end = Math.max(last.end, range.end);
        } else {
            merged.push({...range});
        }
    }
    return merged;
}

/** Index of the first range in sorted, merged `ranges` that ends after `offset`. */
export function firstRangeEndingAfter(ranges: ReadonlyArray<Range>, offset: number): number {
    let lo = 0;
    let hi = ranges.length;
    while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (ranges[mid].end <= offset) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    return lo;
}

/** The parts of `range` not covered by sorted, merged `holes`. */
export function subtractRanges(range: Range, holes: ReadonlyArray<Range>): Range[] {
    const pieces: Range[] = [];
    let cursor = range.start;
    for (let i = firstRangeEndingAfter(holes, range.start); i < holes.length; i++) {
        const hole = holes[i];
        if (hole.start >= range.end) {
            break;
        }
        if (hole.start > cursor) {
            pieces.push({start: cursor, end: hole.start});
        }
        cursor = Math.max(cursor, hole.end);
    }
    if (cursor < range.end) {
        pieces.push({start: cursor, end: range.end});
    }
    return pieces;
}

export type Line = {
    start: number;
    /** End of the line's content, before "\r\n" or "\n". */
    end: number;
    /** Start of the next line (after the line break). */
    next: number;
    text: string;
};

/** The lines of text[start, end), with offsets into `text`. */
export function* lines(text: string, start = 0, end = text.length): Generator<Line> {
    let lineStart = start;
    while (lineStart < end) {
        let breakAt = text.indexOf("\n", lineStart);
        if (breakAt < 0 || breakAt >= end) {
            breakAt = end;
        }
        const contentEnd =
            breakAt > lineStart && text[breakAt - 1] === "\r" ? breakAt - 1 : breakAt;
        const next = Math.min(breakAt + 1, end);
        yield {start: lineStart, end: contentEnd, next, text: text.slice(lineStart, contentEnd)};
        if (breakAt >= end) {
            return;
        }
        lineStart = next;
    }
}
