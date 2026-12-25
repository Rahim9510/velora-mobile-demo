import type { Pool } from "pg";
import type { CatalogTitle, CreateTitleInput } from "../domain/catalog.js";

interface TitleRow {
  id: string;
  slug: string;
  title: string;
  synopsis: string;
  language_code: string;
  status: CatalogTitle["status"];
  release_at: Date | string | null;
}

function mapTitle(row: TitleRow): CatalogTitle {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    synopsis: row.synopsis,
    languageCode: row.language_code,
    status: row.status,
    releaseAt: row.release_at === null ? null : new Date(row.release_at).toISOString(),
  };
}

export class PostgresCatalogRepository {
  constructor(private readonly pool: Pool) {}

  async listPublished(): Promise<CatalogTitle[]> {
    const result = await this.pool.query<TitleRow>(
      `SELECT id, slug, title, synopsis, language_code, status, release_at
       FROM titles
       WHERE status = 'published'
         AND (release_at IS NULL OR release_at <= now())
       ORDER BY release_at DESC NULLS LAST, title ASC
       LIMIT 100`,
    );
    return result.rows.map(mapTitle);
  }

  async findPublishedBySlug(slug: string): Promise<CatalogTitle | null> {
    const result = await this.pool.query<TitleRow>(
      `SELECT id, slug, title, synopsis, language_code, status, release_at
       FROM titles
       WHERE slug = $1
         AND status = 'published'
         AND (release_at IS NULL OR release_at <= now())
       LIMIT 1`,
      [slug],
    );
    return result.rows[0] ? mapTitle(result.rows[0]) : null;
  }

  /** New titles are always drafts; this method cannot publish content. */
  async createDraft(input: Required<CreateTitleInput>): Promise<CatalogTitle> {
    const result = await this.pool.query<TitleRow>(
      `INSERT INTO titles (slug, title, synopsis, language_code, status, release_at)
       VALUES ($1, $2, $3, $4, 'draft', $5)
       RETURNING id, slug, title, synopsis, language_code, status, release_at`,
      [input.slug, input.title, input.synopsis, input.languageCode, input.releaseAt],
    );
    return mapTitle(result.rows[0]);
  }

  async updateStatus(id: string, status: "review" | "withdrawn"): Promise<CatalogTitle | null> {
    const result = await this.pool.query<TitleRow>(
      `UPDATE titles
       SET status = $2, updated_at = now()
       WHERE id = $1 AND status IN ('draft', 'review', 'published')
       RETURNING id, slug, title, synopsis, language_code, status, release_at`,
      [id, status],
    );
    return result.rows[0] ? mapTitle(result.rows[0]) : null;
  }
}
