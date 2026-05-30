import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import type { AdminSingleOrder } from "@/lib/api/admin-orders-api";

function formatMoney(
  value: string | number,
  currency = "USD"
) {
  return `${currency} ${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function generateOrderInvoicePdf(
  order: AdminSingleOrder
) {
  const doc = new jsPDF();

  const pageWidth = doc.internal.pageSize.getWidth();

  // =========================
  // HEADER
  // =========================

  doc.setFillColor(34, 197, 94);
  doc.rect(0, 0, pageWidth, 42, "F");

  doc.setTextColor(255, 255, 255);

  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("TREVOR BEATS", 14, 18);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(
    "Professional Music Licensing & Beat Marketplace",
    14,
    27
  );

  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("INVOICE", pageWidth - 48, 22);

  doc.setTextColor(0, 0, 0);

  // =========================
  // STATUS BADGE
  // =========================

  const badgeColor =
    order.status === "paid"
      ? [34, 197, 94]
      : order.status === "pending"
      ? [245, 158, 11]
      : [239, 68, 68];

  doc.setFillColor(
    badgeColor[0],
    badgeColor[1],
    badgeColor[2]
  );

  doc.roundedRect(14, 50, 32, 10, 2, 2, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);

  doc.text(
    order.status.toUpperCase(),
    21,
    57
  );

  doc.setTextColor(0, 0, 0);

  // =========================
  // CUSTOMER SECTION
  // =========================

  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Bill To", 14, 78);

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");

  doc.text(order.customer_name, 14, 88);
  doc.text(order.customer_email, 14, 96);

  if (order.customer_phone) {
    doc.text(order.customer_phone, 14, 104);
  }

  // =========================
  // INVOICE DETAILS
  // =========================

  doc.setFont("helvetica", "bold");
  doc.text("Invoice Details", 120, 78);

  doc.setFont("helvetica", "normal");

  doc.text("Reference:", 120, 88);
  doc.text(order.reference, 150, 88);

  doc.text("Date:", 120, 96);
  doc.text(order.created_at, 150, 96);

  doc.text("Payment:", 120, 104);
  doc.text(order.payment_method, 150, 104);

  // =========================
  // ITEMS TABLE
  // =========================

  autoTable(doc, {
    startY: 120,

    head: [
      [
        "Beat",
        "License",
        "License Key",
        "Amount",
      ],
    ],

    body: order.items.map((item) => [
      item.beat_title,
      item.license_tier_display,
      item.license_key,
      formatMoney(
        item.price,
        order.currency
      ),
    ]),

    theme: "striped",

    styles: {
      fontSize: 9,
      cellPadding: 4,
    },

    headStyles: {
      fillColor: [34, 197, 94],
      textColor: [255, 255, 255],
    },
  });

  const finalY =
    (doc as jsPDF & {
      lastAutoTable?: {
        finalY: number;
      };
    }).lastAutoTable?.finalY ?? 160;

  // =========================
  // TOTAL BOX
  // =========================

  doc.setDrawColor(220);

  doc.roundedRect(
    120,
    finalY + 10,
    70,
    28,
    2,
    2
  );

  doc.setFont("helvetica", "normal");

  doc.text(
    "Subtotal",
    126,
    finalY + 21
  );

  doc.text(
    formatMoney(
      order.subtotal,
      order.currency
    ),
    165,
    finalY + 21
  );

  doc.setFont("helvetica", "bold");

  doc.text(
    "Total",
    126,
    finalY + 32
  );

  doc.text(
    formatMoney(
      order.total_amount,
      order.currency
    ),
    165,
    finalY + 32
  );

  // =========================
  // TRANSACTION SECTION
  // =========================

  if (order.transaction) {
    doc.setFont("helvetica", "bold");

    doc.text(
      "Transaction Information",
      14,
      finalY + 24
    );

    doc.setFont(
      "helvetica",
      "normal"
    );

    doc.text(
      `Reference: ${order.transaction.reference}`,
      14,
      finalY + 34
    );

    doc.text(
      `Gateway: ${order.transaction.payment_gateway}`,
      14,
      finalY + 42
    );

    doc.text(
      `Status: ${order.transaction.status}`,
      14,
      finalY + 50
    );
  }

  // =========================
  // FOOTER
  // =========================

  doc.setDrawColor(230);

  doc.line(
    14,
    270,
    pageWidth - 14,
    270
  );

  doc.setFontSize(9);

  doc.text(
    "Thank you for purchasing from Trevor Beats.",
    14,
    278
  );

  doc.text(
    "This document serves as proof of purchase and license ownership.",
    14,
    284
  );

  doc.save(
    `invoice-${order.reference}.pdf`
  );
}