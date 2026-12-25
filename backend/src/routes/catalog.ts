import type { FastifyInstance } from "fastify";
import type { CatalogTitle } from "../domain/catalog.js";

// In-memory demo data only. Replace with a repository backed by PostgreSQL
// before using this API for real users or editorial operations.
const demoTitles: CatalogTitle[] = [];

export async function registerCatalogRoutes(app: FastifyInstance): Promise<void> {
  app.get("/api/catalog", async () => ({
    items: demoTitles.filter((item) => item.status === "published"),
    source: "demo-memory",
  }));

  app.get<{ Params: { slug: string } }>("/api/catalog/:slug", async (request, reply) => {
    const item = demoTitles.find(
      (candidate) => candidate.slug === request.params.slug && candidate.status === "published",
    );

    if (!item) {
      return reply.code(404).send({ error: "title_not_found" });
    }

    return { item, source: "demo-memory" };
  });
}
