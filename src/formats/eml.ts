import {htmlMarks} from "./html";
import {emptyMarks, lines, type Marks} from "./ranges";

/** Technical headers with no PII worth scanning. Their values are hidden. */
const TECHNICAL_HEADERS =
    /^(content-(type|transfer-encoding|id|language|length)|mime-version|dkim-.*|arc-.*|authentication-results|received-spf|message-id|references|in-reply-to|x-google-.*|x-gm-.*|x-ms-.*)$/i;

/**
 * Email messages (RFC 822 / MIME). Header names are hidden; header values are
 * text (From, To, Subject...) unless the header is technical. Multipart
 * bodies are walked part by part: base64 parts (attachments, encoded bodies)
 * are hidden, quoted-printable escapes are hidden, and HTML parts are read as
 * HTML.
 */
export function emlMarks(text: string): Marks {
    const marks = emptyMarks();
    markPart(text, 0, text.length, marks);
    return marks;
}

function markPart(text: string, start: number, end: number, marks: Marks) {
    const headers = new Map<string, string>();
    let current: string | null = null;
    let hideCurrent = false;
    let bodyStart = end;

    for (const line of lines(text, start, end)) {
        if (line.text === "") {
            bodyStart = line.next;
            break;
        }
        if (/^[ \t]/.test(line.text) && current) {
            headers.set(current, `${headers.get(current)} ${line.text.trim()}`);
            if (hideCurrent) {
                marks.hidden.push({start: line.start, end: line.end});
            }
            continue;
        }
        const header = /^([!-9;-~]+):/.exec(line.text);
        if (!header) {
            // Not a header block after all: treat the rest as body.
            bodyStart = line.start;
            break;
        }
        current = header[1].toLowerCase();
        hideCurrent = TECHNICAL_HEADERS.test(current);
        headers.set(current, line.text.slice(header[0].length).trim());
        marks.hidden.push({
            start: line.start,
            end: hideCurrent ? line.end : line.start + header[0].length,
        });
    }

    const type = headers.get("content-type") ?? "text/plain";
    const encoding = headers.get("content-transfer-encoding")?.trim().toLowerCase();
    const boundary = /boundary\s*=\s*"?([^";]+)"?/i.exec(type)?.[1]?.trim();

    if (/^multipart\//i.test(type) && boundary) {
        let partStart: number | null = null;
        for (const line of lines(text, bodyStart, end)) {
            const trimmed = line.text.trimEnd();
            if (trimmed === `--${boundary}` || trimmed === `--${boundary}--`) {
                if (partStart !== null) {
                    markPart(text, partStart, line.start, marks);
                }
                marks.hidden.push({start: line.start, end: line.end});
                partStart = trimmed.endsWith("--") && trimmed !== `--${boundary}` ? null : line.next;
            }
        }
        return;
    }
    if (encoding === "base64") {
        marks.hidden.push({start: bodyStart, end});
        return;
    }
    if (encoding === "quoted-printable") {
        const body = text.slice(bodyStart, end);
        for (const escape of body.matchAll(/=\r?\n|=[0-9A-F]{2}/g)) {
            const at = bodyStart + escape.index;
            marks.hidden.push({start: at, end: at + escape[0].length});
        }
    }
    if (/^text\/html/i.test(type)) {
        const html = htmlMarks(text, bodyStart, end);
        marks.hidden.push(...html.hidden);
        marks.context.push(...html.context);
        marks.atoms.push(...html.atoms);
    }
}
