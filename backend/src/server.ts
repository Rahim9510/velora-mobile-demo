import Fastify from "fastify";
import { registerCatalogRoutes } from "./routes/catalog.js";
import { registerAdminRoutes } from "./routes/admin.js";
import { checkDatabaseConnection, createDatabasePool } from "./db/pool.js";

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

app.get("/ready", async (_request, reply) => {
  const databaseConnected = database
    ? await checkDatabaseConnection(database)
    : false;
  const ready = databaseConnected;

  if (!ready) {
    return reply.code(503).send({
      ready: false,
      reason: database ? "database_unavailable" : "database_not_configured",
    });
  }

  return { ready: true };
});

app.get("/api/status", async () => {
  const databaseConnected = database
    ? await checkDatabaseConnection(database)
    : false;

  return {
    project: "VELORA",
    backend: "foundation",
    database: {
      configured: database !== null,
      connected: databaseConnected,
      note: databaseConnected
        ? "Read-only connectivity check succeeded."
        : database
          ? "Database is configured but the connectivity check failed."
          : "No DATABASE_URL configured. No database is provisioned.",
    },
    authentication: { configured: false },
    ageAssurance: { configured: false },
    payments: { configured: false },
    videoDelivery: { configured: false },
    externalProviders: { enabled: false, dryRun: true },
  };
});

await registerCatalogRoutes(app, database);
await registerAdminRoutes(app, database);

app.setNotFoundHandler(async (_request, reply) => {
  return reply.code(404).send({ error: "not_found" });
});

try {
  await app.listen({ port, host });
} catch (error) {
  app.log.error(error);
  if (database) await database.end();
  process.exit(1);
}

const shutdown = async () => {
  await app.close();
  if (database) await database.end();
  process.exit(0);
};

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
