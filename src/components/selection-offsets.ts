import type {Range} from "../formats/ranges";

/**
 * The preview marks each rendered piece of the document with data attributes:
 * `data-start` (its offset in the document), and for pieces that don't show
 * the document's own text (redaction tags, collapsed chips) `data-end` and
 * `data-atomic`. These turn a DOM selection back into document offsets.
 */
export const pieceProps = (start: number, end?: number) =>
    end === undefined
        ? {"data-start": start}
        : {"data-start": start, "data-end": end, "data-atomic": ""};

type Edge = "start" | "end";

/** Document offset of the start or end of a rendered piece. */
function pieceEdge(el: HTMLElement, edge: Edge): number {
    const start = Number(el.dataset.start);
    if (edge === "start") {
        return start;
    }
    return el.dataset.end !== undefined
        ? Number(el.dataset.end)
        : start + (el.textContent ?? "").length;
}

/** Offset of the edge of a DOM node, searching into it for a piece. */
function nodeEdge(node: Node, edge: Edge, container: HTMLElement): number | null {
    const el = node instanceof HTMLElement ? node : node.parentElement;
    const own = el?.closest<HTMLElement>("[data-start]");
    if (own && container.contains(own)) {
        return pieceEdge(own, edge);
    }
    if (node instanceof HTMLElement) {
        const pieces = node.querySelectorAll<HTMLElement>("[data-start]");
        const piece = edge === "start" ? pieces[0] : pieces[pieces.length - 1];
        if (piece) {
            return pieceEdge(piece, edge);
        }
    }
    return null;
}

/** Document offset of a DOM boundary point (node + offset) in the preview. */
function pointToOffset(
    container: HTMLElement,
    node: Node,
    offset: number,
    edge: Edge,
): number | null {
    if (node.nodeType === Node.TEXT_NODE) {
        const piece = node.parentElement?.closest<HTMLElement>("[data-start]");
        if (!piece || !container.contains(piece)) {
            return null;
        }
        // Inside a tag or chip the shown text isn't the document's: snap to
        // its outer edge so the whole value is included.
        if (piece.dataset.atomic !== undefined) {
            return pieceEdge(piece, edge);
        }
        return Number(piece.dataset.start) + offset;
    }
    // An element boundary: `offset` counts child nodes.
    const children = node.childNodes;
    if (offset < children.length) {
        return nodeEdge(children[offset], "start", container);
    }
    if (children.length > 0) {
        return nodeEdge(children[children.length - 1], "end", container);
    }
    return nodeEdge(node, edge, container);
}

/**
 * The document range covered by the current selection within `container`,
 * trimmed of surrounding whitespace. Null when there is no selection there,
 * or when it holds no letters or digits.
 */
export function selectionToRange(container: HTMLElement, text: string): Range | null {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
        return null;
    }
    const dom = selection.getRangeAt(0);
    if (!dom.intersectsNode(container)) {
        return null;
    }
    // Keep only the part of the selection inside the document text, e.g.
    // when it starts in the page heading.
    const clamped = dom.cloneRange();
    if (!container.contains(clamped.startContainer)) {
        clamped.setStart(container, 0);
    }
    if (!container.contains(clamped.endContainer)) {
        clamped.setEnd(container, container.childNodes.length);
    }
    let start = pointToOffset(container, clamped.startContainer, clamped.startOffset, "start");
    let end = pointToOffset(container, clamped.endContainer, clamped.endOffset, "end");
    if (start === null || end === null || end <= start) {
        return null;
    }
    while (start < end && /\s/.test(text[start])) {
        start++;
    }
    while (end > start && /\s/.test(text[end - 1])) {
        end--;
    }
    return /[\p{L}\p{N}]/u.test(text.slice(start, end)) ? {start, end} : null;
}
