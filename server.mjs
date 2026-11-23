import { createServer } from "node:http";
import { readFile, realpath, stat } from "node:fs/promises";
import { extname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";

const publicDir = await realpath(fileURLToPath(new URL("./public/", import.meta.url)));
const mime = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json", ".pdf": "application/pdf", ".svg": "image/svg+xml",
  ".woff2": "font/woff2", ".ttf": "font/ttf", ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml", ".md": "text/plain; charset=utf-8",
};
const runtime = JSON.stringify({ release: "workbench", topicHelp: false });

export function makeServer() {
  return createServer(async (request, response) => {
    const send = (status, body, type = "text/plain; charset=utf-8", headers = {}) => {
      response.writeHead(status, {
        "Content-Type": type,
        "Content-Security-Policy": "default-src 'self'; connect-src 'self' https://get.geojs.io; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex, nofollow",
        ...headers,
      });
      response.end(request.method === "HEAD" ? undefined : body);
    };
    if (!["GET", "HEAD"].includes(request.method)) return send(405, "Method not allowed", undefined, { Allow: "GET, HEAD" });
    const host = request.headers.host || "";
    if (!/^(?:localhost|127\.0\.0\.1)(?::\d+)?$/i.test(host)) return send(403, "Local preview only");
    let url, pathname;
    try {
      url = new URL(request.url, "http://" + host);
      pathname = decodeURIComponent(url.pathname);
    } catch {
      return send(400, "Invalid path");
    }
    if (pathname === "/runtime.json") return send(200, runtime, mime[".json"]);
    const segments = pathname.split("/").filter(Boolean);
    if (segments.some(segment => segment.startsWith(".") || /[\\\x00-\x1f]/u.test(segment))) return send(404, "Not found");
    try {
      let file = await realpath(join(publicDir, ...segments));
      if (file !== publicDir && !file.startsWith(publicDir + sep)) return send(404, "Not found");
      if ((await stat(file)).isDirectory()) {
        if (!pathname.endsWith("/")) return send(308, "", undefined, { Location: url.pathname + "/" + url.search });
        file = await realpath(join(file, "index.html"));
      }
      const type = mime[extname(file)];
      if (type && file.startsWith(publicDir + sep)) return send(200, await readFile(file), type);
    } catch (error) {
      if (error.code !== "ENOENT" && error.code !== "ENOTDIR") return send(500, "Request could not be completed");
    }
    return send(404, "Not found");
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || "4179");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error("Choose a PORT between 1 and 65535.");
  makeServer().listen(port, "127.0.0.1", () => console.log("WillForFree source preview at http://127.0.0.1:" + port + "/"));
}
