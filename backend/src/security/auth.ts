import type { FastifyReply, FastifyRequest } from "fastify";

export type AppRole = "viewer" | "editor" | "admin";

export interface AuthenticatedPrincipal {
  subject: string;
  roles: AppRole[];
}

/**
 * Authorization boundary for admin routes.
 *
 * No identity provider is configured in this foundation build, so this
 * deliberately denies every request. Do not accept role claims from request
 * headers or request bodies. A future OIDC/JWT verifier must validate issuer,
 * audience, signature, expiry, and server-managed role membership.
 */
export async function requireAdmin(
  _request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  await reply.code(503).send({
    error: "identity_provider_not_configured",
    message: "Admin operations remain disabled until a trusted identity provider and role store are configured.",
  });
}
