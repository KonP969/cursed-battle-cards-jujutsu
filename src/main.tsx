import { createRoot } from "react-dom/client";
import App from "./App";
import "@fontsource/big-shoulders-display/700";
import "@fontsource/big-shoulders-display/900";
import "@fontsource/instrument-sans/400";
import "@fontsource/instrument-sans/600";
import "@fontsource/yuji-syuku/400";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
