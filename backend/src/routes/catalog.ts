import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import type { CatalogTitle } from "../domain/catalog.js";
import { PostgresCatalogRepository } from "../repositories/catalog.js";

// Empty fallback is deliberately limited to local/demo mode.
const demoTitles: CatalogTitle[] = [];

export async function registerCatalogRoutes(
  app: FastifyInstance,
  database: Pool | null = null,
): Promise<void> {
  const repository = database ? new PostgresCatalogRepository(database) : null;

  app.get("/api/catalog", async () => ({
    items: repository
      ? await repository.listPublished()
      : demoTitles.filter((item) => item.status === "published"),
    source: repository ? "postgresql" : "demo-memory",
  }));

  app.get<{ Params: { slug: string } }>("/api/catalog/:slug", async (request, reply) => {
    const item = repository
      ? await repository.findPublishedBySlug(request.params.slug)
      : demoTitles.find(
          (candidate) => candidate.slug === request.params.slug && candidate.status === "published",
        ) ?? null;

    if (!item) {
      return reply.code(404).send({ error: "title_not_found" });
    }

    return { item, source: repository ? "postgresql" : "demo-memory" };
  });
}
