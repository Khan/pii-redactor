import {View} from "@khanacademy/wonder-blocks-core";
import {ActionItem} from "@khanacademy/wonder-blocks-dropdown";
import {Popover, PopoverContentCore} from "@khanacademy/wonder-blocks-popover";
import {sizing} from "@khanacademy/wonder-blocks-tokens";
import {useCallback, useEffect, useState, type RefObject} from "react";
import type {Range} from "../formats/ranges";
import {StyleSheet} from "../styles/style-sheet";
import {selectionToRange} from "./selection-offsets";

type Props = {
    /** The element holding the document text (with offset attributes). */
    textRef: RefObject<HTMLElement | null>;
    /** The positioned element the anchor is placed in. */
    pageRef: RefObject<HTMLElement | null>;
    /** The document's text. */
    text: string;
    /** Whether a range may be redacted, e.g. not already one redacted value. */
    canRedact: (range: Range) => boolean;
    /** How many places "Redact all" would redact. */
    countAll: (value: string) => number;
    onRedactRange: (range: Range) => void;
    onRedactAll: (value: string) => void;
};

type Open = {
    range: Range;
    count: number;
    /** The selection's box, relative to the page. */
    box: {top: number; left: number; width: number; height: number};
};

/**
 * Offers to redact text the user selects in the document: just this
 * selection, or every occurrence of it.
 */
export function SelectionMenu({
    textRef,
    pageRef,
    text,
    canRedact,
    countAll,
    onRedactRange,
    onRedactAll,
}: Props) {
    const [open, setOpen] = useState<Open | null>(null);

    const check = useCallback(() => {
        const container = textRef.current;
        const page = pageRef.current;
        const selection = window.getSelection();
        if (!container || !page || !selection || selection.rangeCount === 0) {
            return;
        }
        const range = selectionToRange(container, text);
        if (!range || !canRedact(range)) {
            setOpen(null);
            return;
        }
        const rect = selection.getRangeAt(0).getBoundingClientRect();
        const pageRect = page.getBoundingClientRect();
        setOpen({
            range,
            count: countAll(text.slice(range.start, range.end)),
            box: {
                // Absolute positions start inside the page's border.
                top: rect.top - pageRect.top - page.clientTop,
                left: rect.left - pageRect.left - page.clientLeft,
                width: rect.width,
                height: rect.height,
            },
        });
    }, [textRef, pageRef, text, canRedact, countAll]);

    useEffect(() => {
        const container = textRef.current;
        if (!container) {
            return;
        }
        // After the selection settles: on mouse up, or shift+arrow keys.
        const onMouseUp = () => window.setTimeout(check, 0);
        const onKeyUp = (event: KeyboardEvent) => {
            if (event.shiftKey || event.key === "Shift") {
                check();
            }
        };
        container.addEventListener("mouseup", onMouseUp);
        container.addEventListener("keyup", onKeyUp);
        return () => {
            container.removeEventListener("mouseup", onMouseUp);
            container.removeEventListener("keyup", onKeyUp);
        };
    }, [textRef, check]);

    // A new document (or new text) invalidates the selection's offsets.
    const [shownFor, setShownFor] = useState(text);
    if (shownFor !== text) {
        setShownFor(text);
        setOpen(null);
    }

    if (!open) {
        return null;
    }

    const finish = (action: () => void) => {
        action();
        window.getSelection()?.removeAllRanges();
        setOpen(null);
    };

    return (
        <Popover
            opened
            showTail={false}
            dismissEnabled
            placement="top"
            onClose={() => setOpen(null)}
            content={
                <PopoverContentCore closeButtonVisible={false} style={styles.content}>
                    <View role="menu" aria-label="Redact selected text">
                        <ActionItem
                            label="Redact this"
                            onClick={() => finish(() => onRedactRange(open.range))}
                        />
                        <ActionItem
                            label={`Redact all (${open.count})`}
                            onClick={() =>
                                finish(() =>
                                    onRedactAll(text.slice(open.range.start, open.range.end)),
                                )
                            }
                        />
                    </View>
                </PopoverContentCore>
            }
        >
            <span
                aria-hidden
                style={{
                    position: "absolute",
                    pointerEvents: "none",
                    top: open.box.top,
                    left: open.box.left,
                    width: open.box.width,
                    height: open.box.height,
                }}
            />
        </Popover>
    );
}

const styles = StyleSheet.create({
    content: {
        // Menu items bring their own padding.
        padding: `${sizing.size_080}`,
        minWidth: 180,
    },
});
