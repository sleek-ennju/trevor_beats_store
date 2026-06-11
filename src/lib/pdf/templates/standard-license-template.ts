import jsPDF from "jspdf";

import type { UserLicenseRecord } from "@/lib/api/user-dashboard-api";
import type { AuthUser } from "@/store/auth-store";

import {
  addWrappedText,
  drawAgreementFooter,
  drawAgreementHeader,
  drawAgreementMetaBox,
  drawSectionTitle,
  ensureAgreementSpace,
  getAgreementCustomerName,
} from "@/lib/pdf/license-agreement-pdf-helpers";

import {
  formatAgreementDate,
  formatAgreementMoney,
  getSafePdfFileName,
} from "@/lib/pdf/generate-license-agreement-pdf";

export function generateStandardLicensePdf(
  license: UserLicenseRecord,
  user: AuthUser | null
) {
  const doc = new jsPDF();

  const customerName = getAgreementCustomerName(user);
  const purchaseDate = formatAgreementDate(
    license.purchase.order_date
  );

  const amount = formatAgreementMoney(
    license.purchase.total_amount,
    license.purchase.currency
  );

  drawAgreementHeader(
    doc,
    "Standard License Agreement"
  );

  drawAgreementMetaBox(
    doc,
    license,
    user
  );

  let y = 114;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(
    doc,
    "License Agreement",
    y
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  y = addWrappedText(
    doc,
    `This Standard License Agreement is made effective as of ${purchaseDate} between Trevor Beats ("Licensor") and ${customerName} ("Licensee").`,
    14,
    y
  );

  y += 4;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(
    doc,
    "Grant of License",
    y
  );

  y = addWrappedText(
    doc,
    `The Licensor grants the Licensee a non-exclusive commercial license to use the beat titled "${license.beat.title}" in accordance with the terms outlined below.`,
    14,
    y
  );

  y += 4;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(
    doc,
    "Rights Granted",
    y
  );

  const rights = [
    "Commercial use of the licensed beat.",
    "Distribution of up to five hundred thousand (500,000) streams.",
    "Distribution through all major streaming platforms.",
    "Use in up to five (5) radio stations.",
    "Creation of commercial releases using the licensed beat.",
    "Use of the supplied WAV file.",
    "Retention of ownership of the newly created master recording.",
  ];

  rights.forEach((right) => {
    y = addWrappedText(
      doc,
      `• ${right}`,
      18,
      y,
      176
    );
  });

  y += 4;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(
    doc,
    "Restrictions",
    y
  );

  const restrictions = [
    "The beat remains non-exclusive.",
    "Trevor Beats may continue licensing the beat to other customers.",
    "The beat may not be resold, transferred, or sublicensed.",
    "The Licensee may not claim ownership of the underlying composition.",
    "Content ID registration requires written permission from Trevor Beats.",
  ];

  restrictions.forEach((restriction) => {
    y = addWrappedText(
      doc,
      `• ${restriction}`,
      18,
      y,
      176
    );
  });

  y += 4;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(
    doc,
    "Payment and Credit",
    y
  );

  y = addWrappedText(
    doc,
    `The Licensee has paid ${amount} for this license and agrees to provide production credit as "Produced by Trevor Beats" wherever reasonably possible.`,
    14,
    y
  );

  y += 4;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(
    doc,
    "Ownership",
    y
  );

  y = addWrappedText(
    doc,
    "Trevor Beats retains ownership of the original beat, composition, publishing rights, and all intellectual property associated with the instrumental.",
    14,
    y
  );

  drawAgreementFooter(
    doc,
    license,
    user
  );

  doc.save(
    `${getSafePdfFileName(
      license.beat.title
    )}-standard-license-agreement.pdf`
  );
}