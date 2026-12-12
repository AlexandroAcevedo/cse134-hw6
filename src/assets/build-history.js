const repository = "https://github.com/AlexandroAcevedo/cse134-hw5";
const endpoint = "https://api.github.com/repos/AlexandroAcevedo/cse134-hw5/commits?sha=main&per_page=3";

class BuildHistory extends HTMLElement {
  static observedAttributes = ["count"];
  #items = [];

  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: "open" });
    root.append(document.querySelector("#history-template").content.cloneNode(true));
    root.querySelector("button").addEventListener("click", () => this.#load());
  }

  attributeChangedCallback() {
    if (this.#items.length) this.#render();
  }

  #render() {
    const list = this.shadowRoot.querySelector("ol");
    const count = this.getAttribute("count") === "3" ? 3 : 1;
    const visible = this.#items.slice(0, count);
    list.replaceChildren(...visible.map(({ sha, message, date }) => {
      const li = document.createElement("li");
      const link = document.createElement("a");
      link.href = `${repository}/commit/${sha}`;
      link.textContent = message;
      const time = document.createElement("time");
      time.dateTime = date;
      time.textContent = new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium", timeZone: "UTC"
      }).format(new Date(date));
      li.append(link, " · ", time);
      return li;
    }));
    list.hidden = false;
    this.shadowRoot.querySelector("[role=status]").textContent =
      `Showing ${visible.length} recent ${visible.length === 1 ? "change" : "changes"}.`;
  }

  async #load() {
    const button = this.shadowRoot.querySelector("button");
    if (button.getAttribute("aria-disabled") === "true") return;
    const status = this.shadowRoot.querySelector("[role=status]");
    button.setAttribute("aria-disabled", "true");
    status.textContent = "Loading recent changes…";
    try {
      const response = await fetch(endpoint, { signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Unexpected GitHub response");
      const items = data.flatMap((entry) => {
        const sha = entry?.sha;
        const message = entry?.commit?.message;
        const date = entry?.commit?.committer?.date;
        if (typeof sha !== "string" || !/^[0-9a-f]{40}$/i.test(sha) ||
            typeof message !== "string" || !message.trim() ||
            typeof date !== "string" || !Number.isFinite(Date.parse(date))) return [];
        return [{ sha, message: message.trim().split("\n")[0], date }];
      });
      if (!items.length) throw new Error("No valid history entries");
      this.#items = items;
      this.#render();
      button.textContent = "Refresh changes";
    } catch {
      status.textContent = this.#items.length
        ? "Couldn’t refresh GitHub. The previous results are still shown. Try again or browse GitHub directly."
        : "Couldn’t load GitHub changes. Try again or browse GitHub directly.";
      button.textContent = "Try again";
    } finally {
      button.removeAttribute("aria-disabled");
    }
  }
}

customElements.define("build-history", BuildHistory);

const panel = document.querySelector("#hw5-history");
const control = document.querySelector("#history-count");
try { control.value = localStorage.getItem("hw5-history-count") === "3" ? "3" : "1"; }
catch { /* Defaults to one entry without storage. */ }
panel.setAttribute("count", control.value);
control.parentElement.hidden = false;
control.addEventListener("change", () => {
  panel.setAttribute("count", control.value);
  try { localStorage.setItem("hw5-history-count", control.value); } catch { /* Optional preference. */ }
});
