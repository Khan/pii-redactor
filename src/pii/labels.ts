/**
 * Labels produced by @newmean-ai/pii, in the order the side panel groups them,
 * with the human-readable name shown in the UI. The label itself is used as the
 * tag prefix in redacted output, e.g. [DATE_OF_BIRTH_001].
 */
export const LABELS: ReadonlyArray<{label: string; displayName: string}> = [
    {label: "PERSON", displayName: "Name"},
    {label: "PERSON_L2", displayName: "Indirect name"},
    {label: "EMAIL", displayName: "Email"},
    {label: "PHONE", displayName: "Phone"},
    {label: "ADDRESS", displayName: "Address"},
    {label: "DATE_OF_BIRTH", displayName: "Birthday"},
    {label: "ID_NUMBER", displayName: "ID number"},
    {label: "FINANCIAL", displayName: "Financial"},
    {label: "USERNAME", displayName: "Username"},
    {label: "URL", displayName: "URL"},
    {label: "URL_L2", displayName: "Profile URL"},
    {label: "ORG", displayName: "Organization"},
    {label: "SECRET", displayName: "Secret"},
    // Not from the model: values the user redacted by selecting text.
    {label: "CUSTOM", displayName: "Custom"},
];

const byLabel = new Map(LABELS.map((l, i) => [l.label, {...l, order: i}]));

export function labelDisplayName(label: string): string {
    return byLabel.get(label)?.displayName ?? label;
}

/** Sort key for grouping; unknown labels go last. */
export function labelOrder(label: string): number {
    return byLabel.get(label)?.order ?? LABELS.length;
}
