import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import "@khanacademy/wonder-blocks-tokens/styles.css";
// Wonder Blocks components styled with CSS files (and their theme variables).
import "@khanacademy/wonder-blocks-cell/styles.css";
import "@khanacademy/wonder-blocks-cell/css";
import "./index.css";
import App from "./App";
import {applyTheme} from "./theme";

applyTheme();

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
