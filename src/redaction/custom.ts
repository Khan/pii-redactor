import {clipDetections} from "../formats/formats";
import type {Range} from "../formats/ranges";
import type {Detection} from "./types";

/** Label for values the user redacts by selecting text. */
export const CUSTOM_LABEL = "CUSTOM";

/**
 * A selection turned into custom detections: cut around markup the same way
 * model detections are, so structured files stay valid.
 */
export function customDetections(
    text: string,
    range: Range,
    protectedRanges: ReadonlyArray<Range>,
    atoms: ReadonlyArray<Range>,
): Detection[] {
    return clipDetections(text, [{...range, label: CUSTOM_LABEL}], protectedRanges, atoms);
}

/**
 * Each occurrence of `value` in the document, ignoring case (as entities
 * do), as custom detections. Occurrences already redacted (inside one of
 * `redacted`) or that are all markup, such as a JSON key, are left out.
 */
function occurrences(
    text: string,
    value: string,
    protectedRanges: ReadonlyArray<Range>,
    atoms: ReadonlyArray<Range>,
    redacted: ReadonlyArray<Range>,
): Detection[][] {
    const needle = value.toLowerCase();
    if (!needle.trim()) {
        return [];
    }
    const haystack = text.toLowerCase();
    const found: Detection[][] = [];
    for (let at = haystack.indexOf(needle); at >= 0; at = haystack.indexOf(needle, at + needle.length)) {
        const end = at + needle.length;
        if (redacted.some((r) => r.start <= at && end <= r.end)) {
            continue;
        }
        const detections = customDetections(text, {start: at, end}, protectedRanges, atoms);
        if (detections.length > 0) {
            found.push(detections);
        }
    }
    return found;
}

/** "Redact all": every occurrence of `value` not yet redacted. */
export function findAllCustom(
    text: string,
    value: string,
    protectedRanges: ReadonlyArray<Range>,
    atoms: ReadonlyArray<Range>,
    redacted: ReadonlyArray<Range> = [],
): Detection[] {
    return occurrences(text, value, protectedRanges, atoms, redacted).flat();
}

/** How many places "Redact all" would redact. */
export function countOccurrences(
    text: string,
    value: string,
    protectedRanges: ReadonlyArray<Range>,
    atoms: ReadonlyArray<Range>,
    redacted: ReadonlyArray<Range> = [],
): number {
    return occurrences(text, value, protectedRanges, atoms, redacted).length;
}

/**
 * Model detections plus the user's custom ones. Custom detections win: a
 * model detection overlapping one is dropped. Among custom detections the
 * newest wins, so selecting a wider span replaces the narrower ones in it.
 */
export function mergeDetections(
    model: ReadonlyArray<Detection>,
    custom: ReadonlyArray<Detection>,
): Detection[] {
    const overlaps = (a: Detection, b: Detection) => a.start < b.end && b.start < a.end;
    const kept: Detection[] = [];
    for (let i = custom.length - 1; i >= 0; i--) {
        if (!kept.some((k) => overlaps(k, custom[i]))) {
            kept.push(custom[i]);
        }
    }
    kept.sort((a, b) => a.start - b.start);
    return [...model.filter((d) => !kept.some((c) => overlaps(c, d))), ...kept];
}
