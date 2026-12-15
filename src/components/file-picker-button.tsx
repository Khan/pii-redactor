import Button from "@khanacademy/wonder-blocks-button";
import uploadIcon from "@phosphor-icons/core/regular/upload-simple.svg";
import {useRef} from "react";
import {ACCEPTED_EXTENSIONS} from "../file/read-file";

type Props = {
    onFile: (file: File) => void;
    children: string;
    kind?: "primary" | "secondary" | "tertiary";
};

/** A button that opens the browser's file picker for supported files. */
export function FilePickerButton({onFile, children, kind = "primary"}: Props) {
    const inputRef = useRef<HTMLInputElement>(null);
    return (
        <>
            <Button
                kind={kind}
                startIcon={uploadIcon}
                onClick={() => inputRef.current?.click()}
            >
                {children}
            </Button>
            <input
                ref={inputRef}
                type="file"
                accept={ACCEPTED_EXTENSIONS.join(",")}
                hidden
                onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                        onFile(file);
                    }
                    // Let the same file be picked again.
                    event.target.value = "";
                }}
            />
        </>
    );
}
