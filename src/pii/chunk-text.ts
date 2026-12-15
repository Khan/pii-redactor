export type Chunk = {
    /** Offset of the chunk in the original text. */
    start: number;
    text: string;
};

/**
 * Splits text into chunks of roughly `maxChars`, cutting at line breaks where
 * possible (then at whitespace, then anywhere) so that offsets map back to the
 * original text by adding `start`. Concatenating the chunks gives the input.
 */
export function chunkText(text: string, maxChars = 2000): Chunk[] {
    const chunks: Chunk[] = [];
    let start = 0;

    while (start < text.length) {
        let end = Math.min(start + maxChars, text.length);
        if (end < text.length) {
            const window = text.slice(start, end);
            const paragraph = window.lastIndexOf("\n\n");
            const line = window.lastIndexOf("\n");
            const space = window.search(/\s\S*$/);
            const cut = [paragraph, line, space].find((i) => i > 0);
            if (cut !== undefined) {
                end = start + cut + 1;
            }
        }
        chunks.push({start, text: text.slice(start, end)});
        start = end;
    }
    return chunks;
}
