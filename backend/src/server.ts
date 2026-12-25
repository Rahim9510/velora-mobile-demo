import Fastify from "fastify";
import { registerCatalogRoutes } from "./routes/catalog.js";
import { registerAdminRoutes } from "./routes/admin.js";
import { createDatabasePool } from "./db/pool.js";

const app = Fastify({ logger: true });

const port = Number(process.env.PORT ?? 4100);
const host = process.env.HOST ?? "127.0.0.1";
const database = createDatabasePool();

app.get("/health", async () => ({
  ok: true,
  service: "velora-backend",
  mode: "dry-run",
  externalProviderCalls: "disabled",
}));

app.get("/api/status", async () => ({
  project: "VELORA",
  backend: "foundation",
  database: {
    configured: database !== null,
    connected: false,
    note: database
      ? "Connection pool configured; connectivity has not been tested."
      : "No DATABASE_URL configured. No database is provisioned.",
  },
  authentication: { configured: false },
  ageAssurance: { configured: false },
  payments: { configured: false },
  videoDelivery: { configured: false },
  externalProviders: { enabled: false, dryRun: true },
}));

await registerCatalogRoutes(app);
await registerAdminRoutes(app);

app.setNotFoundHandler(async (_request, reply) => {
  return reply.code(404).send({ error: "not_found" });
});

try {
  await app.listen({ port, host });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}

const shutdown = async () => {
  await app.close();
  if (database) await database.end();
  process.exit(0);
};

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
