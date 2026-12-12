"use strict";

const root = document.documentElement;
const colorScheme = matchMedia("(prefers-color-scheme: dark)");
let saved;
try { saved = localStorage.getItem("portfolio-theme"); } catch { /* Optional preference. */ }
if (saved === "light" || saved === "dark") root.dataset.theme = saved;

document.addEventListener("DOMContentLoaded", () => {
  const button = document.querySelector("#theme-toggle");
  const current = () => root.dataset.theme || (colorScheme.matches ? "dark" : "light");
  const refresh = () => {
    const next = current() === "dark" ? "light" : "dark";
    button.textContent = `Switch to ${next}`;
    button.setAttribute("aria-label", `Switch to ${next} theme`);
  };
  button.hidden = false;
  refresh();
  colorScheme.addEventListener("change", refresh);
  button.addEventListener("click", () => {
    root.dataset.theme = current() === "dark" ? "light" : "dark";
    refresh();
    try { localStorage.setItem("portfolio-theme", root.dataset.theme); } catch { /* Works without storage. */ }
  });
});
