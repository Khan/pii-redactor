import {emptyMarks, subtractRanges, type Marks, type Range} from "./ranges";

/** Attributes whose values people read or follow, so may hold PII. */
const TEXT_ATTRIBUTES = new Set([
    "alt",
    "title",
    "href",
    "content",
    "value",
    "placeholder",
    "label",
    "aria-label",
]);

/** Elements whose content is raw, not HTML. Scripts are still scanned, since
 *  they can carry names and emails in string literals; styles are hidden. */
const RAW_ELEMENTS = new Set(["script", "style"]);

/**
 * HTML, or the HTML part of an email, within text[start, end). Text nodes,
 * comments and readable attribute values are text. Tags, character
 * references and styles are hidden. Script contents are scanned as plain
 * text, so PII in string literals is redacted too.
 */
export function htmlMarks(text: string, start = 0, end = text.length): Marks {
    const marks = emptyMarks();
    let i = start;
    while (i < end) {
        if (text.startsWith("<!--", i)) {
            const close = text.indexOf("-->", i + 4);
            marks.hidden.push({start: i, end: i + 4});
            if (close < 0 || close + 3 > end) {
                i = end;
            } else {
                marks.hidden.push({start: close, end: close + 3});
                i = close + 3;
            }
            continue;
        }
        if (text[i] === "<" && /[a-zA-Z/!?]/.test(text[i + 1] ?? "")) {
            const close = text.indexOf(">", i);
            const tagEnd = close < 0 || close >= end ? end : close + 1;
            const tag = text.slice(i, tagEnd);
            marks.hidden.push(...subtractRanges({start: i, end: tagEnd}, attributeValues(tag, i)));
            i = tagEnd;

            const name = /^<\s*([a-zA-Z][\w-]*)/.exec(tag)?.[1]?.toLowerCase();
            if (name && RAW_ELEMENTS.has(name)) {
                const closing = text.toLowerCase().indexOf(`</${name}`, i);
                const rawEnd = closing < 0 || closing >= end ? end : closing;
                if (name === "style") {
                    marks.hidden.push({start: i, end: rawEnd});
                }
                i = rawEnd;
            }
            continue;
        }
        if (text[i] === "&") {
            const ref = /^&(#\d+|#x[0-9a-f]+|[a-z][a-z0-9]*);/i.exec(text.slice(i, i + 12));
            if (ref) {
                marks.hidden.push({start: i, end: i + ref[0].length});
                i += ref[0].length;
                continue;
            }
        }
        i++;
    }
    return marks;
}

/** Offsets of readable attribute values in a tag starting at `offset`. */
function attributeValues(tag: string, offset: number): Range[] {
    const values: Range[] = [];
    const attribute = /([^\s"'<>/=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
    for (const m of tag.matchAll(attribute)) {
        if (!TEXT_ATTRIBUTES.has(m[1].toLowerCase())) {
            continue;
        }
        const value = m[2] ?? m[3] ?? m[4];
        const quoted = m[4] === undefined;
        const valueEnd = offset + m.index + m[0].length - (quoted ? 1 : 0);
        values.push({start: valueEnd - value.length, end: valueEnd});
    }
    return values;
}
