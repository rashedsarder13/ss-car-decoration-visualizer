import { jsPDF } from "jspdf";
import {
  FITMENT_DISCLAIMER,
  groupSummaryItemsByCategory,
  type ConfigurationSummary,
} from "@/lib/pdf/configuration-summary";

function sanitizeFilename(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

/**
 * Client-side PDF export for the configuration summary.
 * Keeps generation in the browser so the customizer stays usable offline of email/booking.
 */
export async function downloadConfigurationPdf(
  summary: ConfigurationSummary,
): Promise<void> {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed <= pageHeight - margin) return;
    doc.addPage();
    y = margin;
  };

  const writeWrapped = (
    text: string,
    options?: { fontSize?: number; fontStyle?: "normal" | "bold"; color?: string },
  ) => {
    const fontSize = options?.fontSize ?? 11;
    const fontStyle = options?.fontStyle ?? "normal";
    doc.setFont("helvetica", fontStyle);
    doc.setFontSize(fontSize);
    if (options?.color) {
      doc.setTextColor(options.color);
    } else {
      doc.setTextColor(16, 24, 32);
    }
    const lines = doc.splitTextToSize(text, contentWidth) as string[];
    const lineHeight = fontSize + 4;
    ensureSpace(lines.length * lineHeight);
    doc.text(lines, margin, y);
    y += lines.length * lineHeight;
  };

  writeWrapped(summary.shop.shopName, { fontSize: 18, fontStyle: "bold" });
  writeWrapped("Configuration summary", { fontSize: 12, color: "#5A6570" });
  y += 8;

  writeWrapped(`Generated: ${new Date(summary.generatedAt).toLocaleString()}`);
  writeWrapped(`Vehicle: ${summary.vehicleName}`, { fontStyle: "bold" });
  y += 10;

  writeWrapped("Selected accessories", { fontSize: 13, fontStyle: "bold" });
  y += 4;

  if (summary.items.length === 0) {
    writeWrapped("No accessories selected.");
  } else {
    const groups = groupSummaryItemsByCategory(summary.items);
    for (const group of groups) {
      ensureSpace(28);
      writeWrapped(group.categoryName, { fontStyle: "bold", color: "#0E7490" });
      for (const item of group.items) {
        writeWrapped(`• ${item.name} — ${item.priceDisplay}`);
      }
      y += 4;
    }
  }

  y += 6;
  writeWrapped(`Estimated total: ${summary.estimatedTotalDisplay}`, {
    fontSize: 13,
    fontStyle: "bold",
  });
  if (summary.hasEstimateDisclaimer) {
    writeWrapped("Some prices are estimates or starting-from amounts.", {
      fontSize: 10,
      color: "#5A6570",
    });
  }

  if (summary.notes) {
    y += 8;
    writeWrapped("Notes", { fontSize: 13, fontStyle: "bold" });
    writeWrapped(summary.notes);
  }

  if (summary.appointment?.dateLabel || summary.appointment?.timeLabel) {
    y += 8;
    writeWrapped("Appointment", { fontSize: 13, fontStyle: "bold" });
    if (summary.appointment.dateLabel) {
      writeWrapped(`Date: ${summary.appointment.dateLabel}`);
    }
    if (summary.appointment.timeLabel) {
      writeWrapped(`Time: ${summary.appointment.timeLabel}`);
    }
  }

  y += 12;
  writeWrapped("Shop contact", { fontSize: 13, fontStyle: "bold" });
  writeWrapped(summary.shop.address);
  writeWrapped(`Phone: ${summary.shop.phone}`);
  writeWrapped(`Email: ${summary.shop.email}`);
  writeWrapped(`Hours: ${summary.shop.openingHours}`);
  writeWrapped(`Map: ${summary.shop.mapUrl}`, { fontSize: 10, color: "#0E7490" });

  y += 14;
  writeWrapped(FITMENT_DISCLAIMER, { fontSize: 10, color: "#5A6570" });

  const filename = `config-${sanitizeFilename(summary.vehicleSlug) || "setup"}-${Date.now()}.pdf`;
  doc.save(filename);
}
