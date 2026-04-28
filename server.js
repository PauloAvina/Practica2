const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3100;
const ROOT = __dirname;
const PRODUCTS_PATH = path.join(ROOT, "data", "products.json");
let products = JSON.parse(fs.readFileSync(PRODUCTS_PATH, "utf8"));

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
  });
}

function getProductsPage(url) {
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const limit = Math.max(1, Number(url.searchParams.get("limit") || 4));
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();

  const filtered = q
    ? products.filter((product) =>
        `${product.title} ${product.description} ${product.category}`
          .toLowerCase()
          .includes(q)
      )
    : products;

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const validPage = Math.min(page, totalPages);
  const start = (validPage - 1) * limit;

  return {
    items: filtered.slice(start, start + limit),
    total,
    page: validPage,
    limit,
    totalPages,
  };
}

function serveStatic(req, res) {
  const requestedPath = req.url === "/" ? "/index.html" : decodeURIComponent(req.url.split("?")[0]);
  const safePath = path.normalize(requestedPath).replace(/^\.\.(\/|\\|$)/, "");
  const filePath = path.join(ROOT, safePath);

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Archivo no encontrado");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/api/products" && req.method === "GET") {
    sendJson(res, 200, getProductsPage(url));
    return;
  }

  if (url.pathname === "/api/products" && req.method === "POST") {
    try {
      const body = await readBody(req);
      const product = {
        id: `vin-${Date.now()}`,
        title: body.title,
        description: body.description,
        category: body.category,
        price: Number(body.price),
        stock: Number(body.stock),
        image: body.image,
      };
      products.unshift(product);
      sendJson(res, 201, product);
    } catch (error) {
      sendJson(res, 400, { message: "JSON invalido" });
    }
    return;
  }

  const productMatch = url.pathname.match(/^\/api\/products\/([^/]+)$/);

  if (productMatch && req.method === "GET") {
    const product = products.find((item) => item.id === productMatch[1]);
    if (!product) sendJson(res, 404, { message: "Producto no encontrado" });
    else sendJson(res, 200, product);
    return;
  }

  if (productMatch && req.method === "PUT") {
    try {
      const body = await readBody(req);
      const id = productMatch[1];
      const index = products.findIndex((item) => item.id === id);
      if (index === -1) {
        sendJson(res, 404, { message: "Producto no encontrado" });
        return;
      }
      products[index] = {
        ...products[index],
        ...body,
        price: Number(body.price),
        stock: Number(body.stock),
      };
      sendJson(res, 200, products[index]);
    } catch (error) {
      sendJson(res, 400, { message: "JSON invalido" });
    }
    return;
  }

  if (productMatch && req.method === "DELETE") {
    const id = productMatch[1];
    const originalLength = products.length;
    products = products.filter((item) => item.id !== id);
    if (products.length === originalLength) sendJson(res, 404, { message: "Producto no encontrado" });
    else sendJson(res, 200, { message: "Producto eliminado" });
    return;
  }

  serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
