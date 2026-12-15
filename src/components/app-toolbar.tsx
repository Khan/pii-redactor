import Button from "@khanacademy/wonder-blocks-button";
import {View} from "@khanacademy/wonder-blocks-core";
import {PhosphorIcon} from "@khanacademy/wonder-blocks-icon";
import {border, semanticColor, sizing} from "@khanacademy/wonder-blocks-tokens";
import {BodyText, Heading} from "@khanacademy/wonder-blocks-typography";
import downloadIcon from "@phosphor-icons/core/regular/download-simple.svg";
import lockIcon from "@phosphor-icons/core/fill/lock-fill.svg";
import {StyleSheet} from "../styles/style-sheet";
import type {ReactNode} from "react";

type Props = {
    fileName: string | null;
    /** Parsing status, shown in the middle of the bar. */
    status: ReactNode;
    /** Extra actions shown before the download button. */
    actions?: ReactNode;
    canDownload: boolean;
    onDownload: () => void;
};

/** Top bar: title, current file, status and the download call to action. */
export function AppToolbar({fileName, status, actions, canDownload, onDownload}: Props) {
    return (
        <View tag="header" style={styles.bar}>
            <View style={styles.title}>
                <View style={styles.brand}>
                    <PhosphorIcon
                        icon={lockIcon}
                        size="medium"
                    />
                    <Heading size="medium" tag="h1">
                        PII Redactor
                    </Heading>
                </View>
                {fileName && (
                    <BodyText size="small" style={styles.fileName}>
                        {fileName}
                    </BodyText>
                )}
            </View>
            <View style={styles.status}>{status}</View>
            {actions}
            <Button startIcon={downloadIcon} disabled={!canDownload} onClick={onDownload}>
                Download redacted
            </Button>
        </View>
    );
}

const styles = StyleSheet.create({
    bar: {
        flexDirection: "row",
        alignItems: "center",
        gap: sizing.size_160,
        paddingBlock: sizing.size_120,
        paddingInline: sizing.size_240,
        borderBlockEnd: `${border.width.thin} solid ${semanticColor.core.border.neutral.subtle}`,
        backgroundColor: semanticColor.core.background.base.default,
    },
    title: {
        flexDirection: "row",
        alignItems: "center",
        gap: sizing.size_120,
        minWidth: 0,
    },
    brand: {
        flexDirection: "row",
        alignItems: "center",
        gap: sizing.size_080,
        flexShrink: 0,
    },
    fileName: {
        color: semanticColor.core.foreground.neutral.subtle,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
    },
    status: {
        flex: 1,
        minWidth: 0,
        alignItems: "flex-end",
    },
});
