import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { existsSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { saveOpenCart } from "./carts";
import { clearCookie, isSuperadmin, loginSuperadmin, sessionCookie } from "./auth";
import {
  adminSnapshot,
  browseStore,
  createProduct,
  createPromotion,
  deleteProduct,
  deletePromotion,
  placeOrder,
  productView,
  setOrderStatus,
  setOrderTransaction,
  setProductActive,
  setPromotionActive,
  storefront,
  updateProduct,
} from "./db";
import {
  activeInput,
  browseInput,
  cartInput,
  checkoutInput,
  idInput,
  loginInput,
  productSaveInput,
  promotionInput,
  statusInput,
  transactionInput,
} from "./validate";

const here = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(here, "../uploads");
const webDir = path.resolve(here, "../../frontend/dist");
const serveWeb = process.env["SERVE_WEB"] === "1";
const port = Number(process.env["PORT"] ?? (serveWeb ? 8080 : 3001));

function send(res: ServerResponse, status: number, value: unknown, extra?: Record<string, string>) {
  const headers: Record<string, string> = { "content-type": "application/json; charset=utf-8", ...extra };
  res.writeHead(status, headers);
  res.end(JSON.stringify(value));
}

function readBody(req: IncomingMessage) {
  return new Promise<unknown>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > 20_000_000) {
        reject(new Error("Upload is too large."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (size === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(new Error("Invalid request."));
      }
    });
    req.on("error", () => reject(new Error("Invalid request.")));
  });
}

function contentType(file: string) {
  if (file.endsWith(".html")) return "text/html; charset=utf-8";
  if (file.endsWith(".js")) return "text/javascript; charset=utf-8";
  if (file.endsWith(".css")) return "text/css; charset=utf-8";
  if (file.endsWith(".svg")) return "image/svg+xml";
  if (file.endsWith(".png")) return "image/png";
  if (file.endsWith(".jpg") || file.endsWith(".jpeg")) return "image/jpeg";
  if (file.endsWith(".webp")) return "image/webp";
  if (file.endsWith(".ico")) return "image/x-icon";
  if (file.endsWith(".woff2")) return "font/woff2";
  return "application/octet-stream";
}

function fileInside(base: string, requestPath: string) {
  const relative = decodeURIComponent(requestPath).replace(/^\/+/, "");
  if (relative.includes("\0")) return null;
  const full = path.resolve(base, relative);
  const root = path.resolve(base).toLowerCase();
  if (full.toLowerCase() !== root && !full.toLowerCase().startsWith(`${root}${path.sep}`)) return null;
  if (!existsSync(full) || !statSync(full).isFile()) return null;
  return full;
}

async function sendFile(res: ServerResponse, filePath: string) {
  const data = await readFile(filePath);
  res.writeHead(200, { "content-type": contentType(filePath) });
  res.end(data);
}

async function handleApi(req: IncomingMessage, res: ServerResponse, url: URL) {
  const authed = isSuperadmin(req.headers.cookie);
  const secure = url.protocol === "https:";
  const route = `${req.method ?? "GET"} ${url.pathname}`;

  if (route === "GET /api/catalog") return send(res, 200, await storefront());
  if (route === "GET /api/shop") return send(res, 200, await browseStore(browseInput(url.searchParams).q, browseInput(url.searchParams).category));
  if (route === "GET /api/session") return send(res, 200, { authenticated: authed });

  if (url.pathname.startsWith("/api/products/") && req.method === "GET") {
    const id = decodeURIComponent(url.pathname.slice("/api/products/".length));
    return send(res, 200, await productView(id));
  }

  const body = req.method === "POST" ? await readBody(req) : {};

  if (route === "POST /api/cart") {
    const input = cartInput(body);
    return send(res, 200, await saveOpenCart(input.id, input.items));
  }
  if (route === "POST /api/login") {
    const result = loginSuperadmin(loginInput(body).username, loginInput(body).password);
    if (!result.ok) return send(res, 200, result);
    return send(res, 200, result, { "set-cookie": sessionCookie(secure) });
  }
  if (route === "POST /api/logout") return send(res, 200, { ok: true }, { "set-cookie": clearCookie() });

  if (url.pathname.startsWith("/api/admin") && !authed) {
    return send(res, 401, { ok: false, error: "Superadmin login required." });
  }
  if (route === "GET /api/admin") return send(res, 200, await adminSnapshot());
  if (route === "POST /api/admin/products") {
    const input = productSaveInput(body);
    return send(res, 200, await (input.id ? updateProduct(input.id, input.product) : createProduct(input.product)));
  }
  if (route === "POST /api/admin/products/active") {
    const input = activeInput(body);
    return send(res, 200, await setProductActive(input.id, input.active));
  }
  if (route === "POST /api/admin/products/delete") return send(res, 200, await deleteProduct(idInput(body)));
  if (route === "POST /api/admin/promotions") return send(res, 200, await createPromotion(promotionInput(body)));
  if (route === "POST /api/admin/promotions/active") {
    const input = activeInput(body);
    return send(res, 200, await setPromotionActive(input.id, input.active));
  }
  if (route === "POST /api/admin/promotions/delete") return send(res, 200, await deletePromotion(idInput(body)));
  if (route === "POST /api/admin/orders/transaction") {
    const input = transactionInput(body);
    return send(res, 200, await setOrderTransaction(input.id, input.transactionId));
  }
  if (route === "POST /api/admin/orders/status") {
    const input = statusInput(body);
    return send(res, 200, await setOrderStatus(input.id, input.status));
  }
  if (route === "POST /api/checkout") return send(res, 200, await placeOrder(checkoutInput(body)));
  return send(res, 404, { ok: false, error: "Not found." });
}

const server = createServer((req, res) => {
  void (async () => {
    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
    try {
      if (url.pathname.startsWith("/api/")) {
        await handleApi(req, res, url);
        return;
      }
      if (url.pathname.startsWith("/uploads/")) {
        const file = fileInside(uploadsDir, url.pathname.slice("/uploads/".length));
        if (!file) {
          send(res, 404, { ok: false, error: "Not found." });
          return;
        }
        await sendFile(res, file);
        return;
      }
      if (serveWeb) {
        const file = fileInside(webDir, url.pathname === "/" ? "/index.html" : url.pathname);
        if (file) {
          await sendFile(res, file);
          return;
        }
        await sendFile(res, path.join(webDir, "index.html"));
        return;
      }
      send(res, 404, { ok: false, error: "Not found." });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Request failed.";
      if (!res.headersSent) send(res, 400, { ok: false, error: message });
    }
  })();
});

server.listen(port, () => {
  console.log(`Ezzibox API on http://localhost:${port}`);
});
