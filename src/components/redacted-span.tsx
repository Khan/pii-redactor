import {addStyle} from "@khanacademy/wonder-blocks-core";
import {border, font, semanticColor, sizing} from "@khanacademy/wonder-blocks-tokens";
import Tooltip from "@khanacademy/wonder-blocks-tooltip";
import {StyleSheet} from "../styles/style-sheet";

const StyledSpan = addStyle("span");

type Props = {
    /** Replacement tag shown in place of the value, e.g. "[EMAIL_001]". */
    tag: string;
    /** The original value, revealed in a tooltip. */
    original: string;
};

/** An inverted inline box showing a redaction tag, with the original on hover. */
export function RedactedSpan({tag, original}: Props) {
    return (
        <Tooltip content={original} placement="top">
            <StyledSpan style={styles.tag}>{tag}</StyledSpan>
        </Tooltip>
    );
}

const styles = StyleSheet.create({
    tag: {
        backgroundColor: semanticColor.core.background.neutral.strong,
        color: semanticColor.core.foreground.knockout.default,
        borderRadius: border.radius.radius_040,
        paddingInline: sizing.size_040,
        // Token is typed as number; aphrodite's typings want a weight literal.
        fontWeight: font.weight.bold as 700,
        boxDecorationBreak: "clone",
        WebkitBoxDecorationBreak: "clone",
        cursor: "default",
    },
});
