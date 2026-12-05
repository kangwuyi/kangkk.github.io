import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

const root = fileURLToPath(new URL(".", import.meta.url));
const dataFile = join(root, "data", "movies.json");
const port = Number(process.env.PORT) || 4173;
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

async function readMovies() {
  return JSON.parse(await readFile(dataFile, "utf8"));
}

async function saveMovies(movies) {
  await writeFile(dataFile, `${JSON.stringify(movies, null, 2)}\n`, "utf8");
}

async function readBody(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 32_000) {
      throw Object.assign(new Error("请求内容不能超过 32 KB"), { status: 413 });
    }
  }
  try {
    return JSON.parse(body);
  } catch {
    throw Object.assign(new Error("请求内容不是有效的 JSON"), { status: 400 });
  }
}

function validateMovie(input) {
  const required = ["title", "venue", "date"];
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw Object.assign(new Error("请填写有效的电影信息"), { status: 400 });
  }
  for (const field of required) {
    if (typeof input[field] !== "string" || !input[field].trim()) {
      throw Object.assign(new Error("电影名称、影院和观影日期不能为空"), { status: 400 });
    }
  }
  const parsedDate = new Date(`${input.date}T00:00:00Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(input.date) ||
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== input.date
  ) {
    throw Object.assign(new Error("观影日期格式应为 YYYY-MM-DD"), { status: 400 });
  }
  const genres = Array.isArray(input.genres)
    ? input.genres.filter((genre) => typeof genre === "string").map((genre) => genre.trim()).filter(Boolean)
    : [];
  const rating = Number(input.rating);
  return {
    title: input.title.trim(),
    originalTitle: typeof input.originalTitle === "string" ? input.originalTitle.trim() : "",
    venue: input.venue.trim(),
    date: input.date,
    releaseDate: typeof input.releaseDate === "string" ? input.releaseDate : "",
    hall: typeof input.hall === "string" ? input.hall.trim() : "",
    seats: typeof input.seats === "string" ? input.seats.trim() : "",
    genres,
    rating: Number.isInteger(rating) && rating >= 0 && rating <= 5 ? rating : 0,
    note: typeof input.note === "string" ? input.note.trim() : "",
  };
}

function sendJson(response, status, value) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(value));
}

async function handleApi(request, response, pathname) {
  const moviePath = pathname.match(/^\/api\/movies\/([^/]+)$/);
  if (pathname === "/api/movies" && request.method === "GET") {
    sendJson(response, 200, await readMovies());
    return;
  }
  if (pathname === "/api/movies" && request.method === "POST") {
    const movie = { id: randomUUID(), ...validateMovie(await readBody(request)) };
    const movies = await readMovies();
    movies.unshift(movie);
    await saveMovies(movies);
    sendJson(response, 201, movie);
    return;
  }
  if (moviePath && request.method === "PUT") {
    const movies = await readMovies();
    const index = movies.findIndex((movie) => movie.id === decodeURIComponent(moviePath[1]));
    if (index < 0) {
      sendJson(response, 404, { error: "找不到这张电影票根" });
      return;
    }
    movies[index] = { id: movies[index].id, ...validateMovie(await readBody(request)) };
    await saveMovies(movies);
    sendJson(response, 200, movies[index]);
    return;
  }
  if (moviePath && request.method === "DELETE") {
    const movies = await readMovies();
    const remaining = movies.filter((movie) => movie.id !== decodeURIComponent(moviePath[1]));
    if (remaining.length === movies.length) {
      sendJson(response, 404, { error: "找不到这张电影票根" });
      return;
    }
    await saveMovies(remaining);
    sendJson(response, 200, { ok: true });
    return;
  }
  sendJson(response, 404, { error: "接口不存在" });
}

const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, `http://${request.headers.host}`).pathname;
  try {
    if (pathname.startsWith("/api/")) {
      await handleApi(request, response, pathname);
      return;
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      response.writeHead(405, { Allow: "GET, HEAD" });
      response.end();
      return;
    }
    const requestedPath = pathname === "/" ? "/index.html" : decodeURIComponent(pathname);
    const filePath = normalize(join(root, requestedPath));
    if (!filePath.startsWith(root)) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }
    const content = await readFile(filePath);
    response.writeHead(200, {
      "Content-Type": mimeTypes[extname(filePath)] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    });
    response.end(request.method === "HEAD" ? undefined : content);
  } catch (error) {
    if (response.headersSent) {
      response.destroy(error);
      return;
    }
    const status = error.status || (error.code === "ENOENT" ? 404 : 500);
    if (status === 500) console.error(error);
    sendJson(response, status, { error: status === 404 ? "找不到请求的文件" : error.message });
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Cinema Notes is ready at http://127.0.0.1:${port}`);
});
