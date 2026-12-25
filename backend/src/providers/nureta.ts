/**
 * Provider boundary only. This module deliberately performs no network calls.
 * Do not enable a provider until its API terms, commercial redistribution rights,
 * privacy terms, content policy, pricing, and security have been reviewed.
 */
export interface ProviderReadiness {
  configured: boolean;
  enabled: false;
  dryRun: true;
  reason: string;
}

export function getNuretaReadiness(): ProviderReadiness {
  return {
    configured: Boolean(process.env.NURETA_API_KEY),
    enabled: false,
    dryRun: true,
    reason: "Provider calls are intentionally disabled in this foundation build.",
  };
}
