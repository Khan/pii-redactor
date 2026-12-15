import type {Detection, Entity, EntitySpan} from "./types";

/** Collapses case and whitespace so "Jane  Doe" and "jane doe" are one entity. */
function normalize(value: string): string {
    return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function formatTag(label: string, n: number): string {
    return `[${label}_${String(n).padStart(3, "0")}]`;
}

/**
 * Groups detections into unique entities and numbers them per label in order
 * of first appearance, so tags are stable for a given document.
 */
export function buildEntities(
    text: string,
    detections: ReadonlyArray<Detection>,
): {entities: Entity[]; spans: EntitySpan[]} {
    const sorted = [...detections].sort((a, b) => a.start - b.start);
    const entitiesByKey = new Map<string, Entity>();
    const countsByLabel = new Map<string, number>();
    const spans: EntitySpan[] = [];

    for (const detection of sorted) {
        const value = text.slice(detection.start, detection.end);
        const key = `${detection.label}\u0000${normalize(value)}`;
        let entity = entitiesByKey.get(key);
        if (!entity) {
            const n = (countsByLabel.get(detection.label) ?? 0) + 1;
            countsByLabel.set(detection.label, n);
            entity = {
                id: key,
                label: detection.label,
                value,
                tag: formatTag(detection.label, n),
                count: 0,
            };
            entitiesByKey.set(key, entity);
        }
        entity.count++;
        spans.push({...detection, entityId: entity.id});
    }

    return {entities: [...entitiesByKey.values()], spans};
}
