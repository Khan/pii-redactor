import {View} from "@khanacademy/wonder-blocks-core";
import {useState} from "react";
import {semanticColor} from "@khanacademy/wonder-blocks-tokens";
import {BodyText} from "@khanacademy/wonder-blocks-typography";
import {StyleSheet} from "./styles/style-sheet";
import {AppToolbar} from "./components/app-toolbar";
import {DocumentPreview} from "./components/document-preview";
import {EmptyState} from "./components/empty-state";
import {EntityPanel} from "./components/entity-panel";
import {FileDropZone} from "./components/file-drop-zone";
import {FilePickerButton} from "./components/file-picker-button";
import {ParseStatus} from "./components/parse-status";
import {downloadText} from "./file/download-text";
import {useRedactionSession} from "./use-redaction-session";

export default function App() {
    const session = useRedactionSession();
    const {file, detection} = session;
    const isDone = detection.status === "done";
    const [hoveredEntityId, setHoveredEntityId] = useState<string | null>(null);

    const status = session.fileError ? (
        <BodyText size="small" role="alert" style={styles.error}>
            {session.fileError}
        </BodyText>
    ) : (
        <ParseStatus state={detection} entityCount={session.entities.length} />
    );

    return (
        <View style={styles.app}>
            <AppToolbar
                fileName={file && file.baseName + file.extension}
                status={status}
                actions={
                    file && (
                        <FilePickerButton kind="tertiary" onFile={session.openFile}>
                            Open another file
                        </FilePickerButton>
                    )
                }
                canDownload={!!file && isDone}
                onDownload={() =>
                    file &&
                    downloadText(
                        `${file.baseName}.redacted${file.extension}`,
                        session.getRedactedText(),
                    )
                }
            />
            <FileDropZone onFile={session.openFile}>
                {file ? (
                    <>
                        <DocumentPreview
                            title={file.baseName + file.extension}
                            segments={session.segments}
                            entitiesById={session.entitiesById}
                            monospace={file.kind === "table"}
                            hoveredEntityId={hoveredEntityId}
                            onHoverEntity={setHoveredEntityId}
                        />
                        {isDone && (
                            <EntityPanel
                                entities={session.entities}
                                excluded={session.excluded}
                                onToggleExcluded={session.toggleExcluded}
                                hoveredEntityId={hoveredEntityId}
                                onHoverEntity={setHoveredEntityId}
                            />
                        )}
                    </>
                ) : (
                    <EmptyState onFile={session.openFile} />
                )}
            </FileDropZone>
        </View>
    );
}

const styles = StyleSheet.create({
    app: {
        height: "100%",
    },
    error: {
        color: semanticColor.core.foreground.critical.default,
    },
});
