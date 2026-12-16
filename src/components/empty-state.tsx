import {View} from "@khanacademy/wonder-blocks-core";
import {semanticColor, sizing} from "@khanacademy/wonder-blocks-tokens";
import {BodyText, Heading} from "@khanacademy/wonder-blocks-typography";
import umpmigoUrl from "../assets/umpmigo.svg";
import {StyleSheet, css} from "../styles/style-sheet";
import {ACCEPTED_EXTENSIONS} from "../file/read-file";
import {FilePickerButton} from "./file-picker-button";

type Props = {
    onFile: (file: File) => void;
};

/** Shown in the document card before a document is loaded. */
export function EmptyState({onFile}: Props) {
    return (
        <View style={styles.root}>
            <img src={umpmigoUrl} alt="Umpmigo" className={css(styles.mascot)} />
            <Heading size="large" tag="h2">
                Drop a document
            </Heading>
            <BodyText style={styles.hint}>
                All processing happens right here.
            </BodyText>
            <BodyText style={styles.hint}>
                No data is ever sent elsewhere.
            </BodyText>
            <BodyText size="small" style={styles.hint}>
                {`File types: ${ACCEPTED_EXTENSIONS.join(", ")}`}
            </BodyText>
            <View style={styles.action}>
                <FilePickerButton onFile={onFile}>Choose file</FilePickerButton>
            </View>
            <BodyText size="small" style={styles.hint}>
                <a href="https://github.com/Khan/umpiire-redactor" target="_blank" rel="noopener noreferrer">Learn more</a> about this tool and the locally-running SLM, <strong>pii</strong>.
            </BodyText>
        </View>
    );
}

const styles = StyleSheet.create({
    root: {
        alignItems: "center",
        gap: sizing.size_160,
        paddingBlock: sizing.size_960,
        textAlign: "center",
    },
    mascot: {
        width: 180,
        height: "auto",
        marginBlockEnd: sizing.size_160,
    },
    action: {
        // Sets the button apart from the text above, on top of the gap.
        marginBlockStart: sizing.size_160,
    },
    hint: {
        color: semanticColor.core.foreground.neutral.subtle,
    },
});
