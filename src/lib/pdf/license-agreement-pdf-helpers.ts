import jsPDF from "jspdf";

import type { UserLicenseRecord } from "@/lib/api/user-dashboard-api";
import type { AuthUser } from "@/store/auth-store";


import {
  formatAgreementDate,
  formatAgreementMoney,
} from "@/lib/pdf/generate-license-agreement-pdf";
import { TREVOR_SIGNATURE } from "./signatures";
import { TREVOR_LOGO } from "@/lib/pdf/assets";

export function getAgreementCustomerName(user: AuthUser | null) {
  return user?.username?.trim() || "Licensed Customer";
}

export function getAgreementCustomerEmail(user: AuthUser | null) {
  return user?.email?.trim() || "No Email Provided";
}

export function drawAgreementHeader(doc: jsPDF, title: string) {
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, 46, "F");

  doc.addImage(TREVOR_LOGO, "PNG", 14, 10, 62, 15);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(20, 20, 20);

  doc.text(title.toUpperCase(), pageWidth - 14, 20, {
    align: "right",
  });

  doc.setDrawColor(34, 197, 94);
  doc.setLineWidth(0.8);
  doc.line(14, 38, pageWidth - 14, 38);

  doc.setTextColor(0, 0, 0);
}

export function drawAgreementMetaBox(
  doc: jsPDF,
  license: UserLicenseRecord,
  user: AuthUser | null
) {
  const customerName = getAgreementCustomerName(user);
  const customerEmail = getAgreementCustomerEmail(user);

  doc.setDrawColor(220);
  doc.roundedRect(14, 48, 182, 52, 2, 2);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Agreement Details", 20, 58);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  doc.text(`Licensee: ${customerName}`, 20, 68);
  doc.text(`Email: ${customerEmail}`, 20, 76);
  doc.text(`Beat: ${license.beat.title}`, 20, 84);
  doc.text(`License Key: ${license.license.key}`, 20, 92);

  doc.text(`Order: ${license.purchase.order_number}`, 112, 68);

  doc.text(
    `Purchase Date: ${formatAgreementDate(license.purchase.order_date)}`,
    112,
    76
  );

  doc.text(
    `Amount: ${formatAgreementMoney(
      license.purchase.total_amount,
      license.purchase.currency
    )}`,
    112,
    84
  );

  doc.text(`License: ${license.license_tier.display_name}`, 112, 92);
}

export function addWrappedText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth = 182,
  lineHeight = 6
) {
  const lines = doc.splitTextToSize(text, maxWidth);

  doc.text(lines, x, y);

  return y + lines.length * lineHeight;
}

export function drawSectionTitle(doc: jsPDF, title: string, y: number) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(title, 14, y);

  doc.setDrawColor(34, 197, 94);
  doc.line(14, y + 2, 196, y + 2);

  return y + 9;
}

export function drawAgreementFooter(
  doc: jsPDF,
  license: UserLicenseRecord,
  user: AuthUser | null
) {
  const pageWidth = doc.internal.pageSize.getWidth();

  const customerName = getAgreementCustomerName(user);
  const customerEmail = getAgreementCustomerEmail(user);

  doc.addPage();

  // =========================
  // PAGE 2 HEADER
  // =========================

  doc.setFillColor(34, 197, 94);
  doc.rect(0, 0, pageWidth, 34, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("TREVOR BEATS", 14, 15);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Professional Music Licensing & Beat Marketplace", 14, 24);

  doc.setTextColor(0, 0, 0);

  // =========================
  // EXECUTION TITLE
  // =========================

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("LICENSE EXECUTION", 14, 54);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(90, 90, 90);
  doc.text(
    "This page confirms the execution and electronic acceptance of this license agreement.",
    14,
    64
  );

  doc.setTextColor(0, 0, 0);

  // =========================
  // LICENSOR SECTION
  // =========================

  doc.setDrawColor(230);
  doc.roundedRect(14, 82, 182, 58, 3, 3);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("LICENSOR", 22, 96);

  doc.addImage(TREVOR_SIGNATURE, "PNG", 22, 102, 52, 18);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Trevor Beats", 22, 128);

  doc.setFontSize(9);
  doc.setTextColor(90, 90, 90);
  doc.text("Producer / Licensor", 22, 135);

  doc.setTextColor(0, 0, 0);

  // =========================
  // LICENSEE SECTION
  // =========================

  doc.setDrawColor(230);
  doc.roundedRect(14, 152, 182, 74, 3, 3);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("LICENSEE", 22, 166);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(customerName, 22, 178);
  doc.text(customerEmail, 22, 186);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Accepted electronically via TrevorBeats.com", 22, 202);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`Date: ${formatAgreementDate(license.purchase.order_date)}`, 22, 214);

  // =========================
// VERIFICATION SECTION
// =========================

doc.setDrawColor(220);
doc.roundedRect(14, 238, 182, 36, 3, 3);

doc.setFont("helvetica", "bold");
doc.setFontSize(10);
doc.setTextColor(20, 20, 20);
doc.text("VERIFICATION RECORD", 22, 250);

doc.setFont("helvetica", "normal");
doc.setFontSize(8.5);
doc.setTextColor(70, 70, 70);

doc.text(`Order Number: ${license.purchase.order_number}`, 22, 260);
doc.text(`License Key: ${license.license.key}`, 22, 267);

// Clean verified pill
doc.setFillColor(34, 197, 94);
doc.roundedRect(142, 253, 36, 10, 3, 3, "F");

doc.setTextColor(255, 255, 255);
doc.setFont("helvetica", "bold");
doc.setFontSize(7.5);

doc.text(
  "VERIFIED",
  160,
  259.5,
  {
    align: "center",
  }
);

doc.setTextColor(0, 0, 0);
}


export function ensureAgreementSpace(
  doc: jsPDF,
  currentY: number,
  requiredSpace = 32
) {
  const pageHeight = doc.internal.pageSize.getHeight();
  const bottomMargin = 22;

  if (currentY + requiredSpace > pageHeight - bottomMargin) {
    doc.addPage();
    return 24;
  }

  return currentY;
}