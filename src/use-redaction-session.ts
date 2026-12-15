import {useCallback, useMemo, useState} from "react";
import {isAcceptedFile, readFile, ACCEPTED_EXTENSIONS, type LoadedFile} from "./file/read-file";
import {usePiiDetection} from "./pii/use-pii-detection";
import {applyRedaction} from "./redaction/apply-redaction";
import {buildKeyMap} from "./redaction/key-map";
import {clipDetections} from "./formats/formats";
import {buildEntities} from "./redaction/build-entities";
import {
    countOccurrences,
    customDetections,
    findAllCustom,
    mergeDetections,
} from "./redaction/custom";
import type {Detection} from "./redaction/types";
import type {Range} from "./formats/ranges";
import {segmentText} from "./redaction/segment-text";

/**
 * State for one document: the loaded file, detection status, the entities
 * found, the values the user redacted by hand and which ones the user chose
 * not to redact.
 */
export function useRedactionSession() {
    const [file, setFile] = useState<LoadedFile | null>(null);
    const [excluded, setExcluded] = useState<ReadonlySet<string>>(new Set());
    const [fileError, setFileError] = useState<string | null>(null);
    /** Values the user selected and redacted ("Custom" in the panel). */
    const [custom, setCustom] = useState<ReadonlyArray<Detection>>([]);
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
            setCustom([]);
            detect(loaded.scanText, loaded.format.table ? "table" : "text");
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
                ? buildEntities(
                      file.text,
                      mergeDetections(
                          clipDetections(
                              file.text,
                              detection.detections,
                              file.protectedRanges,
                              file.atoms,
                          ),
                          custom,
                      ),
                  )
                : {entities: [], spans: []},
        [file, detection, custom],
    );

    /** Where values are redacted now (not those set to "Don't redact"). */
    const redacted = useMemo(
        () => spans.filter((span) => !excluded.has(span.entityId)),
        [spans, excluded],
    );

    /** Redacts exactly the selected range. */
    const redactRange = useCallback(
        (range: Range) => {
            if (file) {
                const added = customDetections(file.text, range, file.protectedRanges, file.atoms);
                setCustom((prev) => [...prev, ...added]);
            }
        },
        [file],
    );

    /** Redacts every occurrence of `value` not yet redacted, ignoring case. */
    const redactAll = useCallback(
        (value: string) => {
            if (file) {
                const added = findAllCustom(
                    file.text,
                    value,
                    file.protectedRanges,
                    file.atoms,
                    redacted,
                );
                setCustom((prev) => [...prev, ...added]);
            }
        },
        [file, redacted],
    );

    const countAll = useCallback(
        (value: string) =>
            file
                ? countOccurrences(file.text, value, file.protectedRanges, file.atoms, redacted)
                : 0,
        [file, redacted],
    );

    const entitiesById = useMemo(
        () => new Map(entities.map((e) => [e.id, e])),
        [entities],
    );

    // Every detected value, excluded or not: the preview shows excluded values
    // as light tags so they can be redacted again. The download
    // (applyRedaction) leaves them as plain, unmarked text.
    const segments = useMemo(
        () => (file ? segmentText(file.text, spans, undefined, file.protectedRanges) : []),
        [file, spans],
    );

    const getRedactedText = useCallback(
        () => (file ? applyRedaction(file.text, spans, entities, excluded, file.atoms) : ""),
        [file, spans, entities, excluded],
    );

    const getKeyMap = useCallback(
        (redactedFileName: string) => buildKeyMap(redactedFileName, entities, excluded),
        [entities, excluded],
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
        getKeyMap,
        redactRange,
        redactAll,
        countAll,
    };
}
