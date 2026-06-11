import type { UserLicenseRecord } from "@/lib/api/user-dashboard-api";
import type { AuthUser } from "@/store/auth-store";

import { generateBasicLicensePdf } from "@/lib/pdf/templates/basic-license-template";
import { generateStandardLicensePdf } from "@/lib/pdf/templates/standard-license-template";
import { generateUnlimitedLicensePdf } from "@/lib/pdf/templates/unlimited-license-template";
import { generateExclusiveLicensePdf } from "@/lib/pdf/templates/exclusive-license-template";

export type LicenseAgreementType =
  | "basic"
  | "standard"
  | "unlimited"
  | "exclusive";

export function getLicenseAgreementType(
  license: UserLicenseRecord
): LicenseAgreementType {
  const type = license.license_tier.name.toLowerCase();

  if (
    type === "basic" ||
    type === "standard" ||
    type === "unlimited" ||
    type === "exclusive"
  ) {
    return type;
  }

  throw new Error("Unsupported license agreement type");
}

export function getSafePdfFileName(value: string) {
  return value
    .trim()
    .replace(/[^a-z0-9]/gi, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

export function formatAgreementDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatAgreementMoney(value: string | number, currency = "USD") {
  return `${currency} ${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function generateLicenseAgreementPdf(
  license: UserLicenseRecord,
  user: AuthUser | null
) {
  const agreementType = getLicenseAgreementType(license);

  switch (agreementType) {
    case "basic":
      return generateBasicLicensePdf(license, user);

    case "standard":
      return generateStandardLicensePdf(license, user);

    case "unlimited":
      return generateUnlimitedLicensePdf(license, user);

    case "exclusive":
      return generateExclusiveLicensePdf(license, user);

    default:
      throw new Error("Unsupported license agreement type");
  }
}