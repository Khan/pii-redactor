import type {Detection} from "../redaction/types";
import {emlMarks} from "./eml";
import {htmlMarks} from "./html";
import {jsonMarks} from "./json";
import {firstRangeEndingAfter, mergeRanges, subtractRanges, type Marks, type Range} from "./ranges";
import {rtfMarks} from "./rtf";
import {subtitleMarks} from "./subtitles";
import {tableMarks} from "./table";

export type Format = {
    extensions: ReadonlyArray<string>;
    /** A delimited table: run the library's table mode (which keeps
     *  delimiters and quotes intact) and show the preview as a table. */
    table?: {delimiter: string};
    /** Show the preview in a monospace font. */
    monospace?: boolean;
    /** Marks the parts of the document that are not human text. */
    marks?: (text: string) => Marks;
};

export const FORMATS: ReadonlyArray<Format> = [
    {extensions: [".txt", ".md"]},
    {extensions: [".csv"], table: {delimiter: ","}, marks: tableMarks(",")},
    {extensions: [".tsv"], table: {delimiter: "\t"}, marks: tableMarks("\t")},
    {extensions: [".vtt", ".srt"], marks: subtitleMarks},
    {extensions: [".json", ".jsonl"], monospace: true, marks: jsonMarks},
    {extensions: [".html", ".htm"], monospace: true, marks: (text) => htmlMarks(text)},
    {extensions: [".eml"], monospace: true, marks: emlMarks},
    {extensions: [".rtf"], monospace: true, marks: rtfMarks},
];

export const ACCEPTED_EXTENSIONS = FORMATS.flatMap((f) => f.extensions);

export function formatFor(extension: string): Format | undefined {
    return FORMATS.find((f) => f.extensions.includes(extension.toLowerCase()));
}

export type Prepared = {
    /** What the model reads: the document with hidden parts blanked out.
     *  Same length as the document, so offsets carry over unchanged. */
    scanText: string;
    /** Sorted, merged ranges that are never redacted (hidden and context). */
    protectedRanges: Range[];
    /** Sorted values replaced whole, with a quoted tag (see `Marks.atoms`). */
    atoms: Range[];
};

export function prepare(text: string, format: Format): Prepared {
    if (!format.marks) {
        return {scanText: text, protectedRanges: [], atoms: []};
    }
    const {hidden, context, atoms} = format.marks(text);
    return {
        scanText: blankOut(text, mergeRanges(hidden)),
        protectedRanges: mergeRanges([...hidden, ...context]),
        atoms: mergeRanges(atoms),
    };
}

/** Replaces the ranges with spaces, keeping line breaks so lines stay put. */
function blankOut(text: string, ranges: ReadonlyArray<Range>): string {
    let out = "";
    let cursor = 0;
    for (const {start, end} of ranges) {
        out += text.slice(cursor, start) + text.slice(start, end).replace(/[^\r\n]/g, " ");
        cursor = end;
    }
    return out + text.slice(cursor);
}

/**
 * Cuts detections around protected ranges, so a detection that runs across
 * markup becomes one detection per piece of text, and trims whitespace from
 * each piece. Pieces with no letter or digit are dropped. A piece touching an
 * atom grows to cover the whole atom.
 */
export function clipDetections(
    text: string,
    detections: ReadonlyArray<Detection>,
    protectedRanges: ReadonlyArray<Range>,
    atoms: ReadonlyArray<Range> = [],
): Detection[] {
    if (protectedRanges.length === 0 && atoms.length === 0) {
        return [...detections];
    }
    const clipped: Detection[] = [];
    for (const detection of detections) {
        const first = firstRangeEndingAfter(protectedRanges, detection.start);
        const untouched =
            first === protectedRanges.length || protectedRanges[first].start >= detection.end;
        const pieces = untouched ? [detection] : subtractRanges(detection, protectedRanges);
        for (let {start, end} of pieces) {
            while (start < end && /\s/.test(text[start])) {
                start++;
            }
            while (end > start && /\s/.test(text[end - 1])) {
                end--;
            }
            if (!/[\p{L}\p{N}]/u.test(text.slice(start, end))) {
                continue;
            }
            const atom = atoms[firstRangeEndingAfter(atoms, start)];
            if (atom && atom.start < end) {
                start = Math.min(start, atom.start);
                end = Math.max(end, atom.end);
            }
            clipped.push({label: detection.label, start, end});
        }
    }
    return clipped;
}
