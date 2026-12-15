import {border, semanticColor} from "@khanacademy/wonder-blocks-tokens";
import {StyleSheet, css} from "../styles/style-sheet";
import {useState, type DragEvent, type ReactNode} from "react";

type Props = {
    onFile: (file: File) => void;
    children: ReactNode;
};

const hasFiles = (e: DragEvent) => e.dataTransfer.types.includes("Files");

/** Accepts a dropped file anywhere inside it, with a highlight while dragging. */
export function FileDropZone({onFile, children}: Props) {
    // dragenter/dragleave fire for every child, so count the depth.
    const [dragDepth, setDragDepth] = useState(0);

    return (
        <div
            className={css(styles.zone, dragDepth > 0 && styles.dragging)}
            onDragEnter={(e) => hasFiles(e) && setDragDepth((d) => d + 1)}
            onDragLeave={() => setDragDepth((d) => Math.max(0, d - 1))}
            onDragOver={(e) => hasFiles(e) && e.preventDefault()}
            onDrop={(e) => {
                e.preventDefault();
                setDragDepth(0);
                const file = e.dataTransfer.files[0];
                if (file) {
                    onFile(file);
                }
            }}
        >
            {children}
        </div>
    );
}

const styles = StyleSheet.create({
    zone: {
        display: "flex",
        flex: 1,
        minHeight: 0,
    },
    dragging: {
        outline: `${border.width.thick} dashed ${semanticColor.core.border.instructive.default}`,
        outlineOffset: `calc(-1 * ${border.width.thick})`,
        backgroundColor: semanticColor.core.background.instructive.subtle,
    },
});
