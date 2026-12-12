const assert = require("node:assert/strict");
const { mkdtempSync, readFileSync, writeFileSync, cpSync, rmSync, existsSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join, resolve } = require("node:path");
const { execFileSync } = require("node:child_process");

const sandbox = mkdtempSync(join(tmpdir(), "hw6-rebuild-"));
const config = "eleventy.config.js";
const exe = resolve("node_modules/@11ty/eleventy/cmd.cjs");
try {
  cpSync("src", join(sandbox, "src"), { recursive: true });
  cpSync(config, join(sandbox, config));
  const read = (path) => readFileSync(join(sandbox, "_site", path), "utf8");
  const build = (env = process.env) => execFileSync(process.execPath, [exe], { cwd: sandbox, env });
  const source = join(sandbox, "src/_data/projects.json");
  const data = JSON.parse(readFileSync(source));
  const candidate = data.at(-1);
  writeFileSync(source, JSON.stringify(data.slice(0, -1)));
  build();
  assert.ok(!existsSync(join(sandbox, "_site/projects", candidate.slug)));
  assert.ok(!read("projects/index.html").includes(candidate.title));
  for (const entry of data.slice(0, 2)) assert.ok(read(`projects/${entry.slug}/index.html`).includes(entry.title));
  writeFileSync(source, JSON.stringify(data));
  build();
  assert.ok(read("projects/index.html").includes(candidate.title));
  assert.ok(read(`projects/${candidate.slug}/index.html`).includes(candidate.title));
  console.log(`PASS: Adding only "${candidate.title}" to projects.json updated the index and created the detail page.`);
  const footer = join(sandbox, "src/_includes/footer.njk");
  writeFileSync(footer, readFileSync(footer, "utf8").replace("Built with Eleventy for CSE 134B", "Shared footer verification"));
  build();
  const targets = ["index.html", "projects/index.html", "about/index.html", "experience/index.html",
    "contact/index.html", ...data.map((entry) => `projects/${entry.slug}/index.html`)];
  for (const page of targets) assert.ok(read(page).includes("Shared footer verification"), page);
  console.log(`PASS: One temporary footer edit updated all ${targets.length} generated pages.`);
  build({ ...process.env, SITE_PATH_PREFIX: "/portfolio-test/" });
  assert.match(read("about/index.html"), /href="\/portfolio-test\/assets\/style\.css"/);
  assert.match(read("projects/index.html"), /href="\/portfolio-test\/projects\//);
  assert.match(read("projects/portfolio-capstone/index.html"), /src="\/portfolio-test\/assets\/build-history\.js"/);
  console.log("PASS: Nested CSS, internal links, and widget scripts honor SITE_PATH_PREFIX.");
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}
