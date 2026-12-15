import {useCallback, useMemo, useState} from "react";
import {isAcceptedFile, readFile, ACCEPTED_EXTENSIONS, type LoadedFile} from "./file/read-file";
import {usePiiDetection} from "./pii/use-pii-detection";
import {applyRedaction} from "./redaction/apply-redaction";
import {buildEntities} from "./redaction/build-entities";
import {segmentText} from "./redaction/segment-text";

/**
 * State for one document: the loaded file, detection status, the entities
 * found and which ones the user chose not to redact.
 */
export function useRedactionSession() {
    const [file, setFile] = useState<LoadedFile | null>(null);
    const [excluded, setExcluded] = useState<ReadonlySet<string>>(new Set());
    const [fileError, setFileError] = useState<string | null>(null);
    const {state: detection, detect} = usePiiDetection();

    const openFile = useCallback(
        async (raw: File) => {
            if (!isAcceptedFile(raw)) {
                setFileError(`Only ${ACCEPTED_EXTENSIONS.join(", ")} files are supported.`);
                return;
            }
            const loaded = await readFile(raw);
            setFileError(null);
            setFile(loaded);
            setExcluded(new Set());
            detect(loaded.text, loaded.kind);
        },
        [detect],
    );

    const toggleExcluded = useCallback((entityId: string) => {
        setExcluded((prev) => {
            const next = new Set(prev);
            if (!next.delete(entityId)) {
                next.add(entityId);
            }
            return next;
        });
    }, []);

    const {entities, spans} = useMemo(
        () =>
            file && detection.status === "done"
                ? buildEntities(file.text, detection.detections)
                : {entities: [], spans: []},
        [file, detection],
    );

    const entitiesById = useMemo(
        () => new Map(entities.map((e) => [e.id, e])),
        [entities],
    );

    const segments = useMemo(
        () => (file ? segmentText(file.text, spans, excluded) : []),
        [file, spans, excluded],
    );

    const getRedactedText = useCallback(
        () => (file ? applyRedaction(file.text, spans, entities, excluded) : ""),
        [file, spans, entities, excluded],
    );

    return {
        file,
        fileError,
        detection,
        entities,
        entitiesById,
        segments,
        excluded,
        openFile,
        toggleExcluded,
        getRedactedText,
    };
}
