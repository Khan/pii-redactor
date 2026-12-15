import {View} from "@khanacademy/wonder-blocks-core";
import {PhosphorIcon} from "@khanacademy/wonder-blocks-icon";
import {semanticColor, sizing} from "@khanacademy/wonder-blocks-tokens";
import {BodyText, Heading} from "@khanacademy/wonder-blocks-typography";
import fileTextIcon from "@phosphor-icons/core/regular/file-text.svg";
import {StyleSheet} from "../styles/style-sheet";
import {FilePickerButton} from "./file-picker-button";

type Props = {
    onFile: (file: File) => void;
};

/** Shown before a document is loaded. */
export function EmptyState({onFile}: Props) {
    return (
        <View style={styles.root}>
            <PhosphorIcon
                icon={fileTextIcon}
                size="xlarge"
                color={semanticColor.core.foreground.neutral.subtle}
            />
            <Heading size="large" tag="h2">
                Drop a document here
            </Heading>
            <BodyText style={styles.hint}>
                .txt, .md or .csv. Everything stays in your browser.
            </BodyText>
            <FilePickerButton onFile={onFile}>Choose file</FilePickerButton>
        </View>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: sizing.size_160,
        padding: sizing.size_320,
        textAlign: "center",
    },
    hint: {
        color: semanticColor.core.foreground.neutral.subtle,
    },
});
