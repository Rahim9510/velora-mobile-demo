import type { FastifyInstance } from "fastify";

export async function registerAdminRoutes(app: FastifyInstance): Promise<void> {
  // These endpoints intentionally fail closed until real authentication,
  // authorization, audit logging, and database persistence are implemented.
  app.get("/api/admin/readiness", async (_request, reply) => {
    return reply.code(503).send({
      error: "admin_not_configured",
      message: "Admin access is disabled until authentication and role-based authorization are implemented.",
    });
  });

  app.post("/api/admin/titles", async (_request, reply) => {
    return reply.code(503).send({
      error: "admin_not_configured",
      message: "Title creation is unavailable until authenticated admin access and persistent storage are configured.",
    });
  });
}
