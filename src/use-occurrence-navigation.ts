import {useCallback, useMemo, useState} from "react";
import type {Segment} from "./redaction/types";

/** One occurrence of an entity: the nth tag for it in the document. */
export type Occurrence = {entityId: string; index: number};

export type NavigationRequest = Occurrence & {
    /** Which side scrolls to it: the document (from the panel) or the
     *  panel (from a tag in the document). */
    scrollTarget: "document" | "panel";
    /** Increases with every request, so repeating one scrolls again. */
    seq: number;
};

/** DOM ids of the current occurrence's tag and its panel row. */
export const CURRENT_OCCURRENCE_ID = "pii-current-occurrence";
export const CURRENT_ROW_ID = "pii-current-row";

/**
 * Tracks the "current" occurrence for moving between the document and the
 * side panel: clicking a value in the panel steps through its tags in
 * document order, wrapping around; clicking a tag selects it and its row.
 */
export function useOccurrenceNavigation(segments: ReadonlyArray<Segment>, resetKey: unknown) {
    const counts = useMemo(() => {
        const byEntity = new Map<string, number>();
        for (const segment of segments) {
            if (segment.kind === "entity") {
                byEntity.set(segment.entityId, (byEntity.get(segment.entityId) ?? 0) + 1);
            }
        }
        return byEntity;
    }, [segments]);

    // The request belongs to the document it was made in: a new resetKey
    // (a new file) starts over without an effect.
    const [state, setState] = useState<{key: unknown; request: NavigationRequest | null}>({
        key: resetKey,
        request: null,
    });
    const request = state.key === resetKey ? state.request : null;
    const update = useCallback(
        (next: (prev: NavigationRequest | null) => NavigationRequest) =>
            setState((prev) => ({
                key: resetKey,
                request: next(prev.key === resetKey ? prev.request : null),
            })),
        [resetKey],
    );

    const goToNext = useCallback(
        (entityId: string) => {
            const total = counts.get(entityId) ?? 0;
            if (total === 0) {
                return;
            }
            update((prev) => ({
                entityId,
                index: prev?.entityId === entityId ? (prev.index + 1) % total : 0,
                scrollTarget: "document",
                seq: (prev?.seq ?? 0) + 1,
            }));
        },
        [counts, update],
    );

    const select = useCallback(
        (entityId: string, index: number) =>
            update((prev) => ({
                entityId,
                index,
                scrollTarget: "panel",
                seq: (prev?.seq ?? 0) + 1,
            })),
        [update],
    );

    // Guards against a stale request after the document's tags change.
    const current =
        request && request.index < (counts.get(request.entityId) ?? 0) ? request : null;

    return {current, counts, goToNext, select};
}

/** Scrolls an element into view, smoothly unless the user prefers less motion. */
export function scrollToId(id: string, block: ScrollLogicalPosition) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({behavior: reduce ? "auto" : "smooth", block});
}
