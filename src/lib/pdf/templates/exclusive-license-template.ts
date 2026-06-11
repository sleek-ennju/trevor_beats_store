import jsPDF from "jspdf";

import type { UserLicenseRecord } from "@/lib/api/user-dashboard-api";
import type { AuthUser } from "@/store/auth-store";

import {
  addWrappedText,
  drawAgreementFooter,
  drawAgreementHeader,
  drawAgreementMetaBox,
  drawSectionTitle,
  getAgreementCustomerName,
  ensureAgreementSpace,
} from "@/lib/pdf/license-agreement-pdf-helpers";

import {
  formatAgreementDate,
  formatAgreementMoney,
  getSafePdfFileName,
} from "@/lib/pdf/generate-license-agreement-pdf";

export function generateExclusiveLicensePdf(
  license: UserLicenseRecord,
  user: AuthUser | null
) {
  const doc = new jsPDF();

  const customerName = getAgreementCustomerName(user);
  const purchaseDate = formatAgreementDate(license.purchase.order_date);
  const amount = formatAgreementMoney(
    license.purchase.total_amount,
    license.purchase.currency
  );

  drawAgreementHeader(doc, "Exclusive License Agreement");
  drawAgreementMetaBox(doc, license, user);

  let y = 114;

  y = drawSectionTitle(doc, "License Agreement", y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  y = addWrappedText(
    doc,
    `This Exclusive License Agreement is made effective as of ${purchaseDate} between Trevor Beats ("Licensor") and ${customerName} ("Licensee").`,
    14,
    y
  );

  y += 4;
    y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(doc, "Grant of License", y);

  y = addWrappedText(
    doc,
    `The Licensor grants the Licensee an exclusive license to use the beat titled "${license.beat.title}" for commercial purposes, including recording, distribution, streaming, public performance, synchronization, and commercial exploitation of a new song created with the beat.`,
    14,
    y
  );

  y += 4;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(doc, "Exclusive Rights", y);

  const exclusiveRights = [
    "The Licensee receives exclusive licensing rights to the beat going forward.",
    "Trevor Beats will not sell, lease, or license the beat to future customers after this exclusive license is issued.",
    "The beat shall be removed from future public sale where applicable.",
    "The Licensee may receive the supplied WAV file and stem files.",
    "The Licensee may commercially release, distribute, perform, and monetize the new song.",
    "The Licensee may use the new song in synchronization with visual media, including music videos, film, and online content.",
  ];

  exclusiveRights.forEach((right) => {
    y = addWrappedText(doc, `• ${right}`, 18, y, 176);
  });

  y += 4;

  y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(doc, "Ownership", y);

  y = addWrappedText(
    doc,
    "Trevor Beats retains ownership of the original beat master and its underlying composition unless otherwise agreed in writing. The Licensee owns the master recording of the new song created using the beat, subject to Trevor Beats' retained producer and publishing rights.",
    14,
    y
  );

  y += 4;

  y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(doc, "Restrictions", y);

  const restrictions = [
    "The original beat may not be resold, relicensed, transferred, or distributed separately.",
    "The Licensee may not claim sole authorship of the original beat or underlying composition.",
    "Any previous non-exclusive licenses issued before the exclusive purchase may remain valid according to their original terms.",
    "Content ID registration must not interfere with prior valid licensees or Trevor Beats' retained rights.",
  ];

  restrictions.forEach((restriction) => {
    y = addWrappedText(doc, `• ${restriction}`, 18, y, 176);
  });

  y += 4;

  y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(doc, "Payment and Credit", y);

  y = addWrappedText(
    doc,
    `The Licensee has paid ${amount} as a one-time, non-refundable fee for the exclusive license granted under this Agreement. The Licensee agrees to credit the Licensor as "Produced by Trevor Beats" wherever reasonably possible.`,
    14,
    y
  );

  drawAgreementFooter(doc, license, user);

  doc.save(
    `${getSafePdfFileName(
      license.beat.title
    )}-exclusive-license-agreement.pdf`
  );
}