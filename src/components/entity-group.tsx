import {View} from "@khanacademy/wonder-blocks-core";
import {border, semanticColor, sizing} from "@khanacademy/wonder-blocks-tokens";
import {Heading} from "@khanacademy/wonder-blocks-typography";
import {StyleSheet} from "../styles/style-sheet";
import type {Entity} from "../redaction/types";
import {EntityRow} from "./entity-row";

type Props = {
    title: string;
    entities: ReadonlyArray<Entity>;
    excluded: ReadonlySet<string>;
    onToggleExcluded: (entityId: string) => void;
    hoveredEntityId: string | null;
    onHoverEntity: (entityId: string | null) => void;
};

/** A titled list of the entities of one label, e.g. "Email". */
export function EntityGroup({
    title,
    entities,
    excluded,
    onToggleExcluded,
    hoveredEntityId,
    onHoverEntity,
}: Props) {
    return (
        <View tag="section" style={styles.group}>
            <Heading size="small" tag="h3" style={styles.title}>
                {`${title} (${entities.length})`}
            </Heading>
            <View tag="ul" style={styles.list}>
                {entities.map((entity) => (
                    <EntityRow
                        key={entity.id}
                        entity={entity}
                        excluded={excluded.has(entity.id)}
                        onToggleExcluded={onToggleExcluded}
                        highlighted={entity.id === hoveredEntityId}
                        onHover={onHoverEntity}
                    />
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    group: {
        paddingBlock: sizing.size_160,
        borderBlockEnd: `${border.width.thin} solid ${semanticColor.core.border.neutral.subtle}`,
    },
    title: {
        color: semanticColor.core.foreground.neutral.default,
    },
    list: {
        margin: 0,
        padding: 0,
        listStyle: "none",
    },
});
