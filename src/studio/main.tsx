import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "@/index.css";
import "@/styles/study.css";
import "./studio.css";

import { Studio } from "./studio";

const root = document.getElementById("root");

if (root) {
  createRoot(root).render(
    <StrictMode>
      <Studio />
    </StrictMode>,
  );
}
