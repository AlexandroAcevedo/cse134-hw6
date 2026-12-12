# Alexandro Acevedo | CSE 134B HW6

A static portfolio for someone who wants to see the software and design work I’ve done at UC San Diego. It started with the Eleventy exercise in [my HW5 repository](https://github.com/AlexandroAcevedo/cse134-hw5), then moved the reusable pieces into one build at the repository root.

## Build and preview

Tested with **Node 24.24.0** and **npm 11.21.3**.

```sh
npm ci
npm run build
npm run preview
```

The whole site is in `_site/`. Open `http://localhost:8080/` after starting the preview. For a preview of the exact generated files without a watch-and-rebuild step, run `node tests/serve.cjs` instead. Do not run both preview servers on port 8080 at once.

### Rebuild and verification

- **Part 1:** [Home](https://darling-dieffenbachia-644e1f.netlify.app/), [About](https://darling-dieffenbachia-644e1f.netlify.app/about/), [Projects](https://darling-dieffenbachia-644e1f.netlify.app/projects/), [Experience](https://darling-dieffenbachia-644e1f.netlify.app/experience/), and [Contact](https://darling-dieffenbachia-644e1f.netlify.app/contact/) use one layout. Edit [the shared footer](src/_includes/footer.njk), rebuild, and open any of those pages or a detail page to see the edit. The automated rebuild test made a temporary footer edit and verified it in all nine pages.
- **Part 2:** [projects.json](src/_data/projects.json) provides the titles, summaries, and case study content for both the [Projects index](https://darling-dieffenbachia-644e1f.netlify.app/projects/) and individual pages. Adding only the **Web Analytics Platform** entry updated the index and created its [detail page](https://darling-dieffenbachia-644e1f.netlify.app/projects/web-analytics/). No template change was needed.
- **Part 3:** The [Portfolio Capstone case study](https://darling-dieffenbachia-644e1f.netlify.app/projects/portfolio-capstone/) contains the live Web Component. The standalone GitHub link and case study work without it.

```sh
npm run build
npm test
npm run test:rebuild
npx playwright install chromium
npm run test:browser
```

To include the real GitHub API check, set `TEST_LIVE_API=1` when running the browser tests. The other browser checks intercept the API to test known responses and failure cases reliably. See [testing notes](docs/TESTING.md).

## Portfolio Walkthrough

### 1. Visitor task and design decisions

A recruiter or classmate can come here to see how I built a web project. From the [homepage](https://darling-dieffenbachia-644e1f.netlify.app/), they can choose **Projects → Portfolio Capstone**. The page describes the migration and lets them choose **Load recent changes** to see the recent HW5 commit summaries and open individual changes on GitHub. The **Show** menu switches between one and three results. I placed it in the capstone case study because the history shows what the portfolio looked like before the migration. It would be less useful on the homepage or on a project unrelated to the portfolio.

[base.njk](src/_includes/base.njk) handles the common page structure and imports the shared footer. [projects.njk](src/projects.njk) builds the index; [project.njk](src/project.njk) uses each entry in [projects.json](src/_data/projects.json) to generate an individual page. Eleventy writes complete HTML at build time. The browser loads [build-history.js](src/assets/build-history.js) to define the custom element and read the display preference. The network request does not happen until the visitor uses the button. Neither GitHub nor JavaScript is needed to generate or read the case study.

### 2. Testing and failure recovery

In the local preview, I verified a live GitHub request and saw a linked commit title and its date. In a separate browser check with predictable API data, the status first said **“Loading recent changes…”** and then **“Showing 1 recent change.”** Using the keyboard to switch to three changed the list, and reloading preserved that choice. I blocked the API request and saw **“Couldn’t load GitHub changes”** with a **Try again** button. After unblocking it, retry loaded the results without a page reload. Two additional failure checks returned HTTP 404 and an unexpected JSON shape. In both cases the previous results stayed visible and the status explained that the refresh failed.

[build-history.js](src/assets/build-history.js) checks HTTP status and the response shape, uses `textContent` for commit messages, and handles recovery in its `catch` and `finally` blocks. With JavaScript disabled I could still browse Projects, open the capstone, read it, and use the [fallback GitHub history link](https://github.com/AlexandroAcevedo/cse134-hw5/commits/main/) rendered in [build-history.njk](src/_includes/build-history.njk).

**Public-site verification:** On the [deployed case study](https://darling-dieffenbachia-644e1f.netlify.app/projects/portfolio-capstone/), **Load recent changes** returned a real GitHub commit and the status said “Showing 1 recent change.” Blocking the API and choosing **Refresh changes** left the commit visible and showed “Couldn’t refresh GitHub. The previous results are still shown.” After unblocking the API, **Try again** restored the success state without reloading. The three-result preference survived a reload. In a separate browser context with JavaScript disabled, I could still navigate from Home to Projects to Portfolio Capstone, read the case study, and find the direct GitHub history link.

### 3. Option B: Why didn’t fetch go to catch on 404?

Getting a 404 still means the browser received an HTTP response, so `fetch()` resolves. In [build-history.js](src/assets/build-history.js), `if (!response.ok)` explicitly throws for non-success status codes. On a first-request 404 the visitor gets an error message, the GitHub fallback link, and a retry button. If a refresh fails after a successful request, the last results stay visible. The intercepted 404 test checks the second behavior independently of the live endpoint.

### 4. Option A: What if the API is frequently unavailable?

I would keep the direct GitHub link and add a small, timestamped cache for the last successful response. In [build-history.js](src/assets/build-history.js), I would cache only the validated commit IDs, titles, and dates, along with when the browser fetched them. When a refresh fails, I would show the cache with an explicit **“Last fetched”** timestamp and a message saying the data could be out of date. I would never use the cached copy as proof of a successful live request. With no cache or unavailable storage, I would keep the current retry and link. The tradeoff is more state to manage and a chance of showing old information. I would test online success, offline with/without cache, broken storage, an expired cache, and whether a fresh retry replaces the timestamp.

### 5. AI code review evaluation

I chose the card loop in [project-list.njk](src/_includes/project-list.njk) for review. The prompt asked for one maintainability strength, one specific improvement, its tradeoff, and how to verify it.

![Readable screenshot of the AI’s review response, captured from a verbatim transcript](docs/ai-review.png)

The review points out that both pages share one card layout, but the include also relies on `featured` being set in its caller. That is accurate: [index.njk](src/index.njk) sets `featured` before the include, while [projects.njk](src/projects.njk) passes through the entire collection by leaving it unset. I would keep the simpler include for the current two pages and adopt an explicit macro parameter if another page needs a different list. Before changing it, I would rebuild, verify three cards on Home and four on Projects, and follow the links to each detail with JavaScript off.

## Design and scope

The headline and project links take priority over the optional mascot. Shared type, spacing, alignment, and colors keep related controls and content clear. Navigation has a visible current-page underline and keyboard focus. The component uses visible loading, success, and error feedback rather than requiring someone to infer what happened. The Kurimanju mug is a real button with keyboard interaction, text feedback, and no animation when reduced motion is requested. The existing Kurimanju image came from HW5; Kurimanju is a Chiikawa character.

I left out the old cheese lab, HTML experiments, media demos, and mock contact forms. The public portfolio has no form that asks a visitor to submit personal information to a test endpoint.


## Extra credit: Project Explorer

[Open the Project Explorer](https://darling-dieffenbachia-644e1f.netlify.app/projects/explorer/). From Projects, choose **Try the Project Explorer**. It has two views: **Choose filters** shows the full list and lets visitors choose a topic and project type; **Filtered projects** shows just the matches. **Edit filters** returns to the full list with your selections intact.

- The form lives in [`src/explorer.njk`](src/explorer.njk). Its `submit` listener in [`src/assets/explorer.js`](src/assets/explorer.js) calls `event.preventDefault()`, reads `topic` and `type` with `FormData`, and shows a loading message. Without `preventDefault()`, the browser starts a normal GET form navigation. The async request might be interrupted, and the current page could not update the result in place.
- The listener uses `fetch()` to **POST** to `https://api.oq-134b.site/validate-inputs` with `Content-Type: application/json` and `JSON.stringify({ inputs })`. For example, choosing Interaction design and Coursework sends `{"inputs":{"topic":"design","type":"coursework"}}`. Only predefined categories are shared. The listener checks `response.ok`, reads JSON, and verifies both returned values are known choices.
- `render("results", validated)` uses the **returned** topic and type to show or hide project cards already generated by Eleventy from [`projects.json`](src/_data/projects.json). If nothing matches, the page says so and offers **Edit filters**. If the API fails, the filter values stay selected and **Try again** sends a new POST.
- `writeURL()` puts the non-sensitive filters in the address bar through the History API. `restoreView()` rebuilds the correct view from the URL on a new tab, refresh, or `popstate`. It does not send another POST just because someone opens a shared result. Ordinary project links work with JavaScript disabled.
- [Browser tests](tests/explorer.spec.js) cover the request body, response-driven filtering, failure and retry, zero results, Back/Forward, shared URLs, phone-width layout, and the no-JavaScript fallback. These tests intercept the course endpoint with known responses. After deployment, test the live endpoint by selecting **Automation** and **Personal project**, submitting, and checking that it returns **Wilds Bot**. Then reload, copy the URL into a new tab, verify Back and Forward, and use DevTools to block and unblock the request while testing retry.
