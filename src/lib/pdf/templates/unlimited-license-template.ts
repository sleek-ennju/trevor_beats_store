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

export function generateUnlimitedLicensePdf(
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

  drawAgreementHeader(doc, "Unlimited + Stems License Agreement");
  drawAgreementMetaBox(doc, license, user);

  let y = 114;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(doc, "License Agreement", y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  y = addWrappedText(
    doc,
    `This Unlimited + Stems License Agreement is made effective as of ${purchaseDate} between Trevor Beats ("Licensor") and ${customerName} ("Licensee").`,
    14,
    y
  );

  y += 4;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(doc, "Grant of License", y);

  y = addWrappedText(
    doc,
    `The Licensor grants the Licensee a non-exclusive, non-transferable unlimited license to use the beat titled "${license.beat.title}" and its individual audio stems for the purpose of creating new musical compositions.`,
    14,
    y
  );

  y += 4;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(doc, "Rights Granted", y);

  const rights = [
    "Use the beat and stems to create new musical compositions.",
    "Receive the supplied WAV file and stem files.",
    "Unlimited digital distribution of the new song.",
    "Unlimited streams across digital platforms.",
    "Unlimited music videos using the new song.",
    "Use the new song in commercial releases.",
    "Modify, remix, rearrange, mix, and master the beat and stems for artistic purposes.",
    "Perform the new song publicly.",
  ];

  rights.forEach((right) => {
    y = addWrappedText(doc, `• ${right}`, 18, y, 176);
  });

  y += 4;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(doc, "Restrictions", y);

  const restrictions = [
    "The beat and stems may not be resold, relicensed, transferred, or distributed separately.",
    "This license is non-exclusive. Trevor Beats may continue to license the beat to other customers.",
    "The Licensee may not claim ownership of the original beat or stems.",
    "The beat and stems may not be used in any defamatory, obscene, or illegal manner.",
    "Content ID registration requires prior written permission from Trevor Beats.",
  ];

  restrictions.forEach((restriction) => {
    y = addWrappedText(doc, `• ${restriction}`, 18, y, 176);
  });

  y += 4;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(doc, "Payment and Credit", y);

  y = addWrappedText(
    doc,
    `The Licensee has paid ${amount} for the rights granted under this Agreement. All payments are non-refundable. The Licensee agrees to credit the Licensor as "Produced by Trevor Beats" on all media, metadata, and promotional materials wherever reasonably possible.`,
    14,
    y
  );

  y += 4;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(doc, "Ownership", y);

  y = addWrappedText(
    doc,
    "Trevor Beats retains all rights, title, and interest in the original beat and stems, including copyright and publishing interests. The Licensee retains ownership of the newly created song, subject to Trevor Beats' ownership of the underlying beat and stems.",
    14,
    y
  );

  drawAgreementFooter(doc, license, user);

  doc.save(
    `${getSafePdfFileName(
      license.beat.title
    )}-unlimited-license-agreement.pdf`
  );
}