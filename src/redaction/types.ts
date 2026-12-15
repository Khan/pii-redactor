/** A raw detection: a [start, end) UTF-16 range of the document with a label. */
export type Detection = {
    start: number;
    end: number;
    label: string;
};

/**
 * A unique PII value. Every occurrence of the same value (same label, same
 * normalized text) shares one entity and therefore one tag.
 */
export type Entity = {
    id: string;
    label: string;
    /** The value as it first appears in the document. */
    value: string;
    /** Stable replacement tag, e.g. "[EMAIL_001]". */
    tag: string;
    /** Number of occurrences in the document. */
    count: number;
};

/** A detection resolved to the entity it belongs to. */
export type EntitySpan = Detection & {entityId: string};

export type Segment =
    | {kind: "text"; text: string}
    /** Markup or data the model did not read, e.g. a timestamp or a JSON key. */
    | {kind: "protected"; text: string}
    | {kind: "entity"; text: string; entityId: string; start: number};
