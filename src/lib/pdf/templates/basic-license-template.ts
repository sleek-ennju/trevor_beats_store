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

export function generateBasicLicensePdf(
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

  drawAgreementHeader(doc, "Basic Lease License Agreement");
  drawAgreementMetaBox(doc, license, user);

  let y = 114;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(doc, "License Agreement", y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  y = addWrappedText(
    doc,
    `This Basic Lease License Agreement is made effective as of ${purchaseDate} between Trevor Beats ("Licensor") and ${customerName} ("Licensee").`,
    14,
    y
  );

  y += 4;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(doc, "Grant of License", y);

  y = addWrappedText(
    doc,
    `The Licensor grants the Licensee a basic non-exclusive lease license to use the beat titled "${license.beat.title}" subject to the terms and conditions of this Agreement.`,
    14,
    y
  );

  y += 4;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(doc, "Rights Granted", y);

  const rights = [
    "Use the beat solely for the creation of one (1) new song.",
    "Distribute up to ten thousand (10,000) copies of the new song across digital platforms.",
    "Create and distribute one (1) music video for the new song.",
    "Keep 100% ownership of the new song master created by the Licensee.",
    "Receive the licensed MP3 file attached to this license.",
  ];

  rights.forEach((right) => {
    y = addWrappedText(doc, `• ${right}`, 18, y, 176);
  });

  y += 4;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(doc, "Limitations", y);

  const limitations = [
    "The Licensee may not sell, resell, redistribute, or re-license the beat in its original form.",
    "The Licensee may not exceed the distribution limits without prior written consent from Trevor Beats.",
    "The Licensee may not register the beat or derivative work with any Content ID system without prior written consent.",
    "This license is non-exclusive. Trevor Beats may continue to license the beat to other artists.",
  ];

  limitations.forEach((limitation) => {
    y = addWrappedText(doc, `• ${limitation}`, 18, y, 176);
  });

  y += 4;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(doc, "Payment and Credit", y);

  y = addWrappedText(
    doc,
    `The Licensee has paid a non-refundable license fee of ${amount}. The Licensee agrees to credit the Licensor as "Produced by Trevor Beats" on all platforms, promotional materials, and metadata related to the new song.`,
    14,
    y
  );

  y += 4;
y = ensureAgreementSpace(doc, y, 45);
  y = drawSectionTitle(doc, "Ownership", y);

  y = addWrappedText(
    doc,
    "Trevor Beats retains full ownership of the original beat and its underlying composition. This Agreement does not transfer ownership of the beat to the Licensee.",
    14,
    y
  );

  drawAgreementFooter(doc, license, user);

  doc.save(
    `${getSafePdfFileName(license.beat.title)}-basic-license-agreement.pdf`
  );
}