import {emptyMarks, lines, type Marks} from "./ranges";

/**
 * WebVTT and SubRip. Hides the header, cue numbers, timing lines and inline
 * tags. A WebVTT voice tag's speaker name (`<v Dana Whitfield>`) stays text.
 */
export function subtitleMarks(text: string): Marks {
    const marks = emptyMarks();
    for (const line of lines(text)) {
        const trimmed = line.text.trim();
        if (
            /^WEBVTT\b/.test(trimmed) ||
            /^(NOTE|STYLE|REGION)\b/.test(trimmed) ||
            trimmed.includes("-->") ||
            /^\d+$/.test(trimmed)
        ) {
            marks.hidden.push({start: line.start, end: line.end});
            continue;
        }
        for (const tag of line.text.matchAll(/<(\/?)([a-zA-Z][\w.]*)?([^>]*)>/g)) {
            const start = line.start + tag.index;
            const end = start + tag[0].length;
            const isVoice = !tag[1] && /^v(\.|$)/.test(tag[2] ?? "") && tag[3].trim();
            if (isVoice) {
                // Hide "<v.class " and ">", keep the name between them.
                const nameStart = end - 1 - tag[3].trimStart().length;
                marks.hidden.push({start, end: nameStart}, {start: end - 1, end});
            } else {
                marks.hidden.push({start, end});
            }
        }
    }
    return marks;
}
