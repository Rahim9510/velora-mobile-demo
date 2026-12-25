import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { validateCreateTitle } from "../domain/catalog.js";
import { PostgresCatalogRepository } from "../repositories/catalog.js";
import { requireAdmin } from "../security/auth.js";

export async function registerAdminRoutes(
  app: FastifyInstance,
  database: Pool | null = null,
): Promise<void> {
  const repository = database ? new PostgresCatalogRepository(database) : null;

  app.get("/api/admin/readiness", {
    preHandler: requireAdmin,
  }, async () => ({
    ok: true,
    message: "Admin identity verified.",
  }));

  app.post<{ Body: unknown }>("/api/admin/titles", {
    preHandler: requireAdmin,
  }, async (request, reply) => {
    if (!repository) {
      return reply.code(503).send({ error: "database_not_configured" });
    }

    const validation = validateCreateTitle(request.body);
    if (!validation.ok) {
      return reply.code(400).send({
        error: "invalid_title_metadata",
        fields: validation.errors,
      });
    }

    try {
      const item = await repository.createDraft(validation.value);
      return reply.code(201).send({ item, status: "draft" });
    } catch (error) {
      // Do not leak SQL text, schema details, or connection information.
      app.log.error({ err: error }, "Could not create editorial draft");
      return reply.code(409).send({ error: "title_conflict_or_storage_error" });
    }
  });
}
