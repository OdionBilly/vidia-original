export type Entitlements = {
  publishProfile: boolean;
  applyToAuditions: boolean;
  requestFeatured: boolean;
  postAuditions: boolean;
  viewApplicants: boolean;
  /**
   * Reserved for a future media service. Playback should ask this module
   * whether the viewer's plan and country may play a title. This app does
   * not serve video.
   */
  streamCatalog: boolean;
};

const NONE: Entitlements = {
  publishProfile: true,
  applyToAuditions: false,
  requestFeatured: false,
  postAuditions: false,
  viewApplicants: false,
  streamCatalog: false,
};

const TALENT: Entitlements = {
  publishProfile: true,
  applyToAuditions: true,
  requestFeatured: true,
  postAuditions: false,
  viewApplicants: false,
  streamCatalog: false,
};

const STUDIO: Entitlements = {
  publishProfile: true,
  applyToAuditions: true,
  requestFeatured: true,
  postAuditions: true,
  viewApplicants: true,
  streamCatalog: false,
};

export function resolveEntitlements(role: string, planCode: string | null, active: boolean): Entitlements {
  if (role === "admin") {
    return { ...STUDIO, viewApplicants: true, postAuditions: true };
  }
  if (!active || !planCode) return NONE;
  if (planCode === "studio") return STUDIO;
  if (planCode === "talent") return TALENT;
  return NONE;
}
