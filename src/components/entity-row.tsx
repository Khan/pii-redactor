import {NeutralBadge} from "@khanacademy/wonder-blocks-badge";
import {View} from "@khanacademy/wonder-blocks-core";
import {ActionItem, ActionMenu} from "@khanacademy/wonder-blocks-dropdown";
import IconButton from "@khanacademy/wonder-blocks-icon-button";
import {font, semanticColor, sizing} from "@khanacademy/wonder-blocks-tokens";
import {BodyText} from "@khanacademy/wonder-blocks-typography";
import dotsThreeIcon from "@phosphor-icons/core/bold/dots-three-bold.svg";
import {StyleSheet} from "../styles/style-sheet";
import type {Entity} from "../redaction/types";

type Props = {
    entity: Entity;
    excluded: boolean;
    onToggleExcluded: (entityId: string) => void;
};

/** One detected value: its text, tag, occurrence count and actions. */
export function EntityRow({entity, excluded, onToggleExcluded}: Props) {
    return (
        <View tag="li" style={styles.row}>
            <View style={styles.text}>
                <BodyText
                    size="small"
                    weight="semi"
                    style={[styles.value, excluded && styles.excluded]}
                >
                    {entity.value}
                </BodyText>
                <BodyText size="xsmall" style={styles.tag}>
                    {excluded ? "Not redacted" : entity.tag}
                </BodyText>
            </View>
            {entity.count > 1 && (
                <NeutralBadge
                    label={String(entity.count)}
                    aria-label={`${entity.count} occurrences`}
                />
            )}
            <ActionMenu
                menuText="Actions"
                alignment="right"
                opener={() => (
                    <IconButton
                        icon={dotsThreeIcon}
                        kind="tertiary"
                        actionType="neutral"
                        size="medium"
                        aria-label={`Actions for ${entity.value}`}
                    />
                )}
            >
                <ActionItem
                    label={excluded ? "Redact again" : "Don't redact"}
                    onClick={() => onToggleExcluded(entity.id)}
                />
            </ActionMenu>
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: sizing.size_080,
        paddingBlock: sizing.size_080,
    },
    text: {
        flex: 1,
        minWidth: 0,
    },
    value: {
        overflowWrap: "anywhere",
    },
    excluded: {
        color: semanticColor.core.foreground.disabled.default,
        textDecoration: "line-through",
    },
    tag: {
        fontFamily: font.family.mono,
        color: semanticColor.core.foreground.neutral.subtle,
    },
});
