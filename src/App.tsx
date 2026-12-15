import {View} from "@khanacademy/wonder-blocks-core";
import {useState} from "react";
import {semanticColor} from "@khanacademy/wonder-blocks-tokens";
import {BodyText} from "@khanacademy/wonder-blocks-typography";
import {StyleSheet} from "./styles/style-sheet";
import {AppToolbar} from "./components/app-toolbar";
import {DocumentPage, DocumentPreview} from "./components/document-preview";
import {EmptyState} from "./components/empty-state";
import {EntityPanel} from "./components/entity-panel";
import {FileDropZone} from "./components/file-drop-zone";
import {FilePickerButton} from "./components/file-picker-button";
import {ParseStatus} from "./components/parse-status";
import {downloadText} from "./file/download-text";
import {KEY_MAP_SUFFIX} from "./redaction/key-map";
import {useOccurrenceNavigation} from "./use-occurrence-navigation";
import {useRedactionSession} from "./use-redaction-session";

export default function App() {
    const session = useRedactionSession();
    const {file, detection} = session;
    const isDone = detection.status === "done";
    const isParsing = detection.status === "parsing";
    const [hoveredEntityId, setHoveredEntityId] = useState<string | null>(null);
    const nav = useOccurrenceNavigation(session.segments, file);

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
                            Open file
                        </FilePickerButton>
                    )
                }
                canDownload={!!file && isDone}
                onDownload={() => {
                    if (!file) {
                        return;
                    }
                    const redactedName = `${file.baseName}.redacted${file.extension}`;
                    downloadText(redactedName, session.getRedactedText());
                    downloadText(
                        file.baseName + KEY_MAP_SUFFIX,
                        session.getKeyMap(redactedName),
                    );
                }}
            />
            <FileDropZone onFile={session.openFile}>
                {file ? (
                    <DocumentPreview
                        title={file.baseName + file.extension}
                        segments={session.segments}
                        entitiesById={session.entitiesById}
                        monospace={file.format.monospace}
                        loading={isParsing}
                        hoveredEntityId={hoveredEntityId}
                        onHoverEntity={setHoveredEntityId}
                        current={nav.current}
                        onSelectOccurrence={nav.select}
                        excluded={session.excluded}
                        text={file.text}
                        countAll={session.countAll}
                        onRedactRange={session.redactRange}
                        onRedactAll={session.redactAll}
                        delimiter={file.format.table?.delimiter}
                    />
                ) : (
                    <DocumentPage label="No document open" fill>
                        <EmptyState onFile={session.openFile} />
                    </DocumentPage>
                )}
                <EntityPanel
                    noDocument={!file || detection.status === "error"}
                    loading={isParsing}
                    entities={session.entities}
                    excluded={session.excluded}
                    onToggleExcluded={session.toggleExcluded}
                    hoveredEntityId={hoveredEntityId}
                    onHoverEntity={setHoveredEntityId}
                    occurrenceCounts={nav.counts}
                    current={nav.current}
                    onGoToNext={nav.goToNext}
                />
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
