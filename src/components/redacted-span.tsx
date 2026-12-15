import {addStyle} from "@khanacademy/wonder-blocks-core";
import {PhosphorIcon} from "@khanacademy/wonder-blocks-icon";
import {border, font, semanticColor, sizing} from "@khanacademy/wonder-blocks-tokens";
import Tooltip from "@khanacademy/wonder-blocks-tooltip";
import {memo} from "react";
import {labelIcon} from "../pii/label-icons";
import {StyleSheet} from "../styles/style-sheet";

const StyledSpan = addStyle("span");

type Props = {
    entityId: string;
    /** The entity's label, e.g. "EMAIL", which picks the icon. */
    label: string;
    /** Replacement tag, e.g. "[EMAIL_001]"; shown here without the brackets. */
    tag: string;
    /** The original value, revealed in a tooltip. */
    original: string;
    /** Whether this entity is hovered here or in the side panel. */
    highlighted: boolean;
    onHover: (entityId: string | null) => void;
};

/**
 * An inverted inline box showing a type icon and the redaction tag, with the
 * original on hover.
 */
export const RedactedSpan = memo(function RedactedSpan({
    entityId,
    label,
    tag,
    original,
    highlighted,
    onHover,
}: Props) {
    const icon = labelIcon(label);
    return (
        <Tooltip content={original} placement="top">
            <StyledSpan
                style={[styles.tag, highlighted && styles.highlighted]}
                onMouseEnter={() => onHover(entityId)}
                onMouseLeave={() => onHover(null)}
            >
                {icon && <PhosphorIcon icon={icon} size="small" style={styles.icon} />}
                {tag.replace(/^\[|\]$/g, "")}
            </StyledSpan>
        </Tooltip>
    );
});

const styles = StyleSheet.create({
    tag: {
        backgroundColor: semanticColor.core.background.base.strong,
        color: semanticColor.core.foreground.knockout.default,
        borderRadius: border.radius.radius_040,
        // No em-relative font token exists; em keeps the tag in scale with
        // the surrounding text in both the prose and monospace previews.
        fontSize: "0.8em",
        padding: `${sizing.size_020} ${sizing.size_040}`,
        // Token is typed as number; aphrodite's typings want a weight literal.
        fontWeight: font.weight.bold as 700,
        boxDecorationBreak: "clone",
        WebkitBoxDecorationBreak: "clone",
        cursor: "default",
    },
    highlighted: {
        backgroundColor: semanticColor.core.background.instructive.default,
    },
    icon: {
        display: "inline-block",
        // Match the tag's (already reduced) text size.
        width: "1em",
        height: "1em",
        verticalAlign: "-0.125em",
        marginInlineEnd: sizing.size_040,
    },
});
