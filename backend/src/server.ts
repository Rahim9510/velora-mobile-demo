import Fastify from "fastify";

const app = Fastify({ logger: true });

const port = Number(process.env.PORT ?? 4100);
const host = process.env.HOST ?? "127.0.0.1";

app.get("/health", async () => ({
  ok: true,
  service: "velora-backend",
  mode: process.env.DRY_RUN === "false" ? "provider-disabled-by-default" : "dry-run",
}));

app.get("/api/status", async () => ({
  project: "VELORA",
  backend: "foundation",
  database: { configured: false, note: "No database is provisioned or connected yet." },
  authentication: { configured: false },
  ageAssurance: { configured: false },
  payments: { configured: false },
  videoDelivery: { configured: false },
  externalProviders: { enabled: false, dryRun: true },
}));

app.setNotFoundHandler(async (_request, reply) => {
  return reply.code(404).send({ error: "not_found" });
});

try {
  await app.listen({ port, host });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
