const { createServer } = require("node:http");
const { readFile, stat } = require("node:fs/promises");
const { resolve, extname, sep } = require("node:path");
const base = resolve("_site");
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".webp": "image/webp", ".json": "application/json" };
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    let file = resolve(base, "." + decodeURIComponent(url.pathname));
    if (file !== base && !file.startsWith(base + sep)) throw new Error("Outside output");
    if ((await stat(file)).isDirectory()) file = resolve(file, "index.html");
    const bytes = await readFile(file);
    res.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" });
    res.end(bytes);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
}).listen(8080, () => console.log("Serving _site on http://localhost:8080"));
