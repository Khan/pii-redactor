import {View} from "@khanacademy/wonder-blocks-core";
import {border, semanticColor, sizing} from "@khanacademy/wonder-blocks-tokens";
import {BodyText, Heading} from "@khanacademy/wonder-blocks-typography";
import {StyleSheet} from "../styles/style-sheet";
import {useMemo} from "react";
import {labelDisplayName, labelOrder} from "../pii/labels";
import type {Entity} from "../redaction/types";
import {EntityGroup} from "./entity-group";

type Props = {
    entities: ReadonlyArray<Entity>;
    excluded: ReadonlySet<string>;
    onToggleExcluded: (entityId: string) => void;
    hoveredEntityId: string | null;
    onHoverEntity: (entityId: string | null) => void;
};

function groupByLabel(entities: ReadonlyArray<Entity>): Array<[string, Entity[]]> {
    const groups = new Map<string, Entity[]>();
    for (const entity of entities) {
        groups.set(entity.label, [...(groups.get(entity.label) ?? []), entity]);
    }
    return [...groups].sort(([a], [b]) => labelOrder(a) - labelOrder(b));
}

/** Side panel listing every detected entity, grouped by type. */
export function EntityPanel({
    entities,
    excluded,
    onToggleExcluded,
    hoveredEntityId,
    onHoverEntity,
}: Props) {
    const groups = useMemo(() => groupByLabel(entities), [entities]);

    return (
        <View tag="aside" aria-label="Detected PII" style={styles.panel}>
            <Heading size="medium" tag="h2">
                Detected PII
            </Heading>
            {groups.length === 0 ? (
                <BodyText style={styles.empty}>No PII found in this document.</BodyText>
            ) : (
                groups.map(([label, items]) => (
                    <EntityGroup
                        key={label}
                        title={labelDisplayName(label)}
                        entities={items}
                        excluded={excluded}
                        onToggleExcluded={onToggleExcluded}
                        hoveredEntityId={hoveredEntityId}
                        onHoverEntity={onHoverEntity}
                    />
                ))
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    panel: {
        // Block, not WB View's flex column: View's min-height: 0 would
        // squash the groups to fit and overlap their rows.
        display: "block",
        width: 360,
        flexShrink: 0,
        overflowY: "auto",
        padding: sizing.size_240,
        borderInlineStart: `${border.width.thin} solid ${semanticColor.core.border.neutral.subtle}`,
        backgroundColor: semanticColor.core.background.base.default,
    },
    empty: {
        marginBlockStart: sizing.size_160,
        color: semanticColor.core.foreground.neutral.subtle,
    },
});
