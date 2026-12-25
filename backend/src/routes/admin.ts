import type { FastifyInstance } from "fastify";
import { requireAdmin } from "../security/auth.js";

export async function registerAdminRoutes(app: FastifyInstance): Promise<void> {
  app.get("/api/admin/readiness", {
    preHandler: requireAdmin,
  }, async () => ({
    ok: true,
    message: "Admin identity verified.",
  }));

  app.post("/api/admin/titles", {
    preHandler: requireAdmin,
  }, async (_request, reply) => {
    // Persistence and publication workflow are not implemented yet.
    return reply.code(503).send({
      error: "admin_storage_not_configured",
      message: "Title creation requires persistent storage and editorial workflow.",
    });
  });
}
