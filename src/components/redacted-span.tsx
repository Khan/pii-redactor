import {addStyle} from "@khanacademy/wonder-blocks-core";
import {PhosphorIcon} from "@khanacademy/wonder-blocks-icon";
import {border, font, semanticColor, sizing} from "@khanacademy/wonder-blocks-tokens";
import Tooltip from "@khanacademy/wonder-blocks-tooltip";
import {memo} from "react";
import {labelIcon} from "../pii/label-icons";
import {pieceProps} from "./selection-offsets";
import {CURRENT_OCCURRENCE_ID} from "../use-occurrence-navigation";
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
    /** Which occurrence of the entity this is, in document order. */
    occurrence: number;
    /** This is the current occurrence: outlined, and the scroll target. */
    current: boolean;
    /** Selects this occurrence, scrolling the panel to its row. */
    onSelect: (entityId: string, occurrence: number) => void;
    /** Set to "Don't redact": shows the real text on a light bubble, so it
     *  stays findable and can be redacted again. */
    excluded: boolean;
    /** Where the value sits in the document, for mapping text selections. */
    start: number;
};

/**
 * An inverted inline box showing a type icon and the redaction tag, with the
 * original on hover. When the value is not being redacted, a light box with
 * the original text instead, and the tag on hover.
 */
export const RedactedSpan = memo(function RedactedSpan({
    entityId,
    label,
    tag,
    original,
    highlighted,
    onHover,
    occurrence,
    current,
    onSelect,
    excluded,
    start,
}: Props) {
    const icon = labelIcon(label);
    const tagText = tag.replace(/^\[|\]$/g, "");
    return (
        <Tooltip
            content={excluded ? `Not redacted (${tagText})` : original}
            placement="top"
            variant="strong"
        >
            <StyledSpan
                {...pieceProps(start, start + original.length)}
                id={current ? CURRENT_OCCURRENCE_ID : undefined}
                role="button"
                tabIndex={0}
                aria-current={current || undefined}
                style={[
                    styles.tag,
                    ...(excluded
                        ? [styles.excluded, (highlighted || current) && styles.excludedActive]
                        : [highlighted && styles.highlighted, current && styles.current]),
                ]}
                onMouseEnter={() => onHover(entityId)}
                onMouseLeave={() => onHover(null)}
                // Keyboard focus highlights every occurrence and the row too.
                onFocus={() => onHover(entityId)}
                onBlur={() => onHover(null)}
                onClick={() => onSelect(entityId, occurrence)}
                onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onSelect(entityId, occurrence);
                    }
                }}
            >
                {icon && <PhosphorIcon icon={icon} size="small" style={styles.icon} />}
                {excluded ? original : tagText}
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
        // Keep the icon with the tag, e.g. in narrow table cells.
        whiteSpace: "nowrap",
        cursor: "pointer",
        ":active": {
            backgroundColor: semanticColor.core.background.instructive.strong,
            color: semanticColor.core.foreground.knockout.default,
        },
        ":focus-visible": {
            outline: `${border.width.medium} solid ${semanticColor.focus.outer}`,
            outlineOffset: border.width.medium,
        },
        // Windows high contrast drops backgrounds: draw the box instead.
        "@media (forced-colors: active)": {
            border: `${border.width.thin} solid CanvasText`,
        },
    },
    excluded: {
        backgroundColor: semanticColor.core.background.neutral.subtle,
        color: semanticColor.core.foreground.neutral.strong,
        // The real text, at its own size and weight, so it reads as content.
        fontSize: "inherit",
        fontWeight: "inherit" as unknown as 400,
        // Real text, which may be long: wraps like the text around it.
        whiteSpace: "inherit",
        ":active": {
            backgroundColor: semanticColor.core.border.neutral.subtle,
            color: semanticColor.core.foreground.neutral.strong,
        },
    },
    /** Hovered or current while not redacted: a step darker, still gray and
     *  quiet. WB has no background token between these two grays, so this
     *  borrows the subtle border gray. */
    excludedActive: {
        backgroundColor: semanticColor.core.border.neutral.subtle,
        "@media (forced-colors: active)": {
            borderColor: "Highlight",
        },
    },
    highlighted: {
        backgroundColor: semanticColor.core.background.instructive.default,
        color: semanticColor.core.foreground.knockout.default,
        "@media (forced-colors: active)": {
            borderColor: "Highlight",
            outline: `${border.width.thin} solid Highlight`,
        },
    },
    current: {
        backgroundColor: semanticColor.core.background.instructive.default,
        color: semanticColor.core.foreground.knockout.default,
        outline: `${border.width.medium} solid ${semanticColor.core.border.instructive.default}`,
        outlineOffset: border.width.medium,
        "@media (forced-colors: active)": {
            borderColor: "Highlight",
            outline: `${border.width.medium} solid Highlight`,
        },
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
