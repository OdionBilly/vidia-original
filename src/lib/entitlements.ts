import type { AccountType } from "./constants";

export type Entitlements = {
  publishProfile: boolean;
  applyToAuditions: boolean;
  requestFeatured: boolean;
  postAuditions: boolean;
  viewApplicants: boolean;
  /**
   * Reserved for a future media service. Playback should ask this module
   * whether a plan may play a title. This app does not serve video.
   */
  streamCatalog: boolean;
};

export function resolveEntitlements(
  role: string,
  planCode: string | null,
  active: boolean,
  accountType: AccountType | string = "practitioner",
  practitionerType: string | null = null,
): Entitlements {
  if (role === "admin") {
    return {
      publishProfile: true,
      applyToAuditions: true,
      requestFeatured: true,
      postAuditions: true,
      viewApplicants: true,
      streamCatalog: false,
    };
  }

  const isPractitioner = accountType === "practitioner";
  const canManageAuditions = isPractitioner && ["Producer", "Casting Director"].includes(practitionerType ?? "");
  return {
    publishProfile: isPractitioner,
    applyToAuditions: isPractitioner,
    requestFeatured: isPractitioner && active && (planCode === "talent" || planCode === "studio"),
    postAuditions: canManageAuditions,
    viewApplicants: canManageAuditions,
    streamCatalog: false,
  };
}
