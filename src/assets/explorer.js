const endpoint = "https://api.oq-134b.site/validate-inputs";
const form = document.querySelector("#project-filters");
const filters = document.querySelector("#explorer-filters");
const topicSelect = form.elements.namedItem("topic");
const typeSelect = form.elements.namedItem("type");
const submit = form.querySelector("button");
const edit = document.querySelector("#edit-filters");
const heading = document.querySelector("#explorer-results-title");
const summary = document.querySelector("#explorer-summary");
const empty = document.querySelector("#explorer-empty");
const share = document.querySelector("#explorer-share");
const status = document.querySelector("#explorer-status");
const cards = [...document.querySelectorAll("[data-project]")];
const all = { topic: "all", type: "all" };
let request = null;

function isValid(inputs) {
  return Array.from(topicSelect.options).some((option) => option.value === inputs?.topic) &&
    Array.from(typeSelect.options).some((option) => option.value === inputs?.type);
}

function writeURL(method, view, inputs) {
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  if (view === "filters") url.searchParams.set("view", "filters");
  url.searchParams.set("topic", inputs.topic);
  url.searchParams.set("type", inputs.type);
  history[method](null, "", url);
}

function render(view, inputs, moveFocus = false) {
  const results = view === "results";
  topicSelect.value = inputs.topic;
  typeSelect.value = inputs.type;
  filters.hidden = results;
  edit.hidden = !results;
  summary.hidden = !results;
  share.hidden = !results;
  heading.textContent = results ? "Filtered projects" : "All case studies";
  let matches = 0;
  for (const card of cards) {
    const topicMatches = inputs.topic === "all" || card.dataset.topics.split(" ").includes(inputs.topic);
    const typeMatches = inputs.type === "all" || card.dataset.type === inputs.type;
    card.hidden = results && !(topicMatches && typeMatches);
    if (!card.hidden) matches++;
  }
  empty.hidden = !results || matches > 0;
  summary.textContent = results
    ? `${matches} ${matches === 1 ? "result" : "results"} · ${topicSelect.selectedOptions[0].text} · ${typeSelect.selectedOptions[0].text}`
    : "";
  if (moveFocus) (results ? heading : topicSelect).focus();
}

function resetRequestUI() {
  submit.removeAttribute("aria-disabled");
  submit.textContent = "Show results";
  status.textContent = "";
}

function restoreView() {
  request?.abort();
  request = null;
  resetRequestUI();
  const params = new URLSearchParams(window.location.search);
  const inputs = { topic: params.get("topic") ?? "all", type: params.get("type") ?? "all" };
  const isFilteredURL = params.has("topic") || params.has("type");
  if (!isValid(inputs)) {
    render("filters", all);
    status.textContent = "This link has an unknown filter. Choose new filters below.";
    return;
  }
  const view = isFilteredURL && params.get("view") !== "filters" ? "results" : "filters";
  render(view, inputs);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (request) return;
  const fields = new FormData(form);
  const inputs = { topic: fields.get("topic"), type: fields.get("type") };
  if (!isValid(inputs)) {
    status.textContent = "Choose a topic and project type, then try again.";
    return;
  }
  const controller = new AbortController();
  request = controller;
  const timeout = window.setTimeout(() => controller.abort(), 8000);
  submit.setAttribute("aria-disabled", "true");
  status.textContent = "Loading results…";
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inputs }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Course API returned ${response.status}`);
    const validated = (await response.json())?.inputs;
    if (!isValid(validated)) throw new Error("Unexpected validation response");
    if (request !== controller) return;
    writeURL("replaceState", "filters", inputs);
    writeURL("pushState", "results", validated);
    resetRequestUI();
    render("results", validated, true);
    status.textContent = summary.textContent;
  } catch {
    if (request !== controller) return;
    status.textContent = "The course API couldn’t return results. Your filters are still selected. Try again.";
    submit.textContent = "Try again";
  } finally {
    window.clearTimeout(timeout);
    if (request === controller) {
      request = null;
      submit.removeAttribute("aria-disabled");
    }
  }
});

edit.addEventListener("click", () => {
  const inputs = { topic: topicSelect.value, type: typeSelect.value };
  writeURL("pushState", "filters", inputs);
  resetRequestUI();
  render("filters", inputs, true);
});
window.addEventListener("popstate", restoreView);
document.querySelector("#explorer-fallback").hidden = true;
restoreView();
