"use server";

import { revalidatePath } from "next/cache";
import { hash, compare } from "bcryptjs";
import { Prisma, AppointmentStatus, PriceType } from "@prisma/client";
import { assertAdminAction } from "@/lib/admin/assert";
import { parseDateKey } from "@/lib/availability/slots";
import { prisma } from "@/lib/db";
import {
  bookingSettingsSchema,
  categorySchema,
  changePasswordSchema,
  gallerySchema,
  parseCsvLines,
  parseJsonField,
  productSchema,
  shopSettingsSchema,
  updateAppointmentSchema,
  vehicleSchema,
} from "@/lib/validation/admin";

export type ActionResult = {
  ok: boolean;
  error?: string;
  message?: string;
};

function checkbox(formData: FormData, name: string) {
  return formData.get(name) === "on" || formData.get(name) === "true";
}

function revalidateAdmin(...paths: string[]) {
  for (const path of paths) revalidatePath(path);
}

export async function updateAppointmentAction(
  formData: FormData,
): Promise<ActionResult> {
  await assertAdminAction();
  const parsed = updateAppointmentSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
    notes: String(formData.get("notes") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  await prisma.appointment.update({
    where: { id: parsed.data.id },
    data: {
      status: parsed.data.status as AppointmentStatus,
      notes: parsed.data.notes?.trim() || null,
    },
  });

  console.info("[admin] appointment updated", {
    id: parsed.data.id,
    status: parsed.data.status,
  });
  revalidateAdmin("/admin", "/admin/appointments");
  return { ok: true, message: "Appointment updated." };
}

export async function saveCategoryAction(
  formData: FormData,
): Promise<ActionResult> {
  await assertAdminAction();
  const parsed = categorySchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    slug: formData.get("slug"),
    image: String(formData.get("image") ?? ""),
    sortOrder: formData.get("sortOrder") ?? 0,
    isActive: checkbox(formData, "isActive"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const data = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    image: parsed.data.image || null,
    sortOrder: parsed.data.sortOrder,
    isActive: parsed.data.isActive,
  };

  if (parsed.data.id) {
    await prisma.accessoryCategory.update({
      where: { id: parsed.data.id },
      data,
    });
  } else {
    await prisma.accessoryCategory.create({ data });
  }

  revalidateAdmin("/admin/categories", "/admin/products", "/");
  return { ok: true, message: "Category saved." };
}

export async function saveVehicleAction(
  formData: FormData,
): Promise<ActionResult> {
  await assertAdminAction();
  const parsed = vehicleSchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    slug: formData.get("slug"),
    sceneUrl: String(formData.get("sceneUrl") ?? ""),
    configJson: String(formData.get("configJson") ?? ""),
    sortOrder: formData.get("sortOrder") ?? 0,
    isActive: checkbox(formData, "isActive"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  let configJson: Prisma.InputJsonValue | typeof Prisma.JsonNull =
    Prisma.JsonNull;
  try {
    const parsedJson = parseJsonField(parsed.data.configJson, "configJson");
    if (parsedJson !== null) configJson = parsedJson as Prisma.InputJsonValue;
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Invalid config JSON",
    };
  }

  const data = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    sceneUrl: parsed.data.sceneUrl || null,
    configJson,
    sortOrder: parsed.data.sortOrder,
    isActive: parsed.data.isActive,
  };

  if (parsed.data.id) {
    await prisma.vehicleCategory.update({
      where: { id: parsed.data.id },
      data,
    });
  } else {
    await prisma.vehicleCategory.create({ data });
  }

  revalidateAdmin("/admin/vehicles", "/customizer", "/api/vehicles");
  return { ok: true, message: "Vehicle saved." };
}

export async function saveProductAction(
  formData: FormData,
): Promise<ActionResult> {
  await assertAdminAction();
  const parsed = productSchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    slug: formData.get("slug"),
    categoryId: formData.get("categoryId"),
    description: String(formData.get("description") ?? ""),
    price: formData.get("price"),
    priceType: formData.get("priceType"),
    images: String(formData.get("images") ?? ""),
    mappingConfig: String(formData.get("mappingConfig") ?? ""),
    vehicleSlugs: String(formData.get("vehicleSlugs") ?? ""),
    sortOrder: formData.get("sortOrder") ?? 0,
    isActive: checkbox(formData, "isActive"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  let mappingConfig: Prisma.InputJsonValue | typeof Prisma.JsonNull =
    Prisma.JsonNull;
  try {
    const parsedJson = parseJsonField(
      parsed.data.mappingConfig,
      "mappingConfig",
    );
    if (parsedJson !== null) mappingConfig = parsedJson as Prisma.InputJsonValue;
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Invalid mapping JSON",
    };
  }

  const images = parseCsvLines(parsed.data.images);
  const vehicleSlugs = parseCsvLines(parsed.data.vehicleSlugs);
  const vehicles = vehicleSlugs.length
    ? await prisma.vehicleCategory.findMany({
        where: { slug: { in: vehicleSlugs } },
        select: { id: true },
      })
    : [];

  const data = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    categoryId: parsed.data.categoryId,
    description: parsed.data.description || null,
    price: parsed.data.price,
    priceType: parsed.data.priceType as PriceType,
    images,
    mappingConfig,
    sortOrder: parsed.data.sortOrder,
    isActive: parsed.data.isActive,
  };

  if (parsed.data.id) {
    await prisma.product.update({
      where: { id: parsed.data.id },
      data: {
        ...data,
        vehicleCategories: { set: vehicles },
      },
    });
  } else {
    await prisma.product.create({
      data: {
        ...data,
        vehicleCategories: { connect: vehicles },
      },
    });
  }

  revalidateAdmin("/admin/products", "/customizer");
  return { ok: true, message: "Product saved." };
}

export async function saveGalleryAction(
  formData: FormData,
): Promise<ActionResult> {
  await assertAdminAction();
  const parsed = gallerySchema.safeParse({
    id: formData.get("id") || undefined,
    url: formData.get("url"),
    caption: String(formData.get("caption") ?? ""),
    sortOrder: formData.get("sortOrder") ?? 0,
    isActive: checkbox(formData, "isActive"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const data = {
    url: parsed.data.url,
    caption: parsed.data.caption || null,
    sortOrder: parsed.data.sortOrder,
    isActive: parsed.data.isActive,
  };

  if (parsed.data.id) {
    await prisma.galleryImage.update({
      where: { id: parsed.data.id },
      data,
    });
  } else {
    await prisma.galleryImage.create({ data });
  }

  revalidateAdmin("/admin/gallery", "/gallery", "/");
  return { ok: true, message: "Gallery image saved." };
}

export async function deleteGalleryAction(
  formData: FormData,
): Promise<ActionResult> {
  await assertAdminAction();
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Missing image id" };
  await prisma.galleryImage.delete({ where: { id } });
  revalidateAdmin("/admin/gallery", "/gallery", "/");
  return { ok: true, message: "Gallery image deleted." };
}

export async function saveShopSettingsAction(
  formData: FormData,
): Promise<ActionResult> {
  await assertAdminAction();
  const parsed = shopSettingsSchema.safeParse({
    shopName: formData.get("shopName"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    address: formData.get("address"),
    openingHours: formData.get("openingHours"),
    mapUrl: formData.get("mapUrl"),
    services: String(formData.get("services") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const services = parseCsvLines(parsed.data.services);
  const entries: Array<{ key: string; value: unknown }> = [
    { key: "shopName", value: parsed.data.shopName },
    { key: "phone", value: parsed.data.phone },
    { key: "email", value: parsed.data.email },
    { key: "address", value: parsed.data.address },
    { key: "openingHours", value: parsed.data.openingHours },
    { key: "mapUrl", value: parsed.data.mapUrl },
    { key: "services", value: services },
  ];

  for (const entry of entries) {
    await prisma.shopSetting.upsert({
      where: { key: entry.key },
      update: { value: entry.value as Prisma.InputJsonValue },
      create: { key: entry.key, value: entry.value as Prisma.InputJsonValue },
    });
  }

  revalidateAdmin("/admin/settings", "/", "/contact", "/booking");
  return { ok: true, message: "Shop settings saved." };
}

export async function saveBookingSettingsAction(
  formData: FormData,
): Promise<ActionResult> {
  await assertAdminAction();
  const parsed = bookingSettingsSchema.safeParse({
    slotDuration: formData.get("slotDuration"),
    dailyStart: formData.get("dailyStart"),
    dailyEnd: formData.get("dailyEnd"),
    capacity: formData.get("capacity"),
    blockedDates: String(formData.get("blockedDates") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  if (parsed.data.dailyStart >= parsed.data.dailyEnd) {
    return { ok: false, error: "dailyEnd must be after dailyStart" };
  }

  const blockedDates = parseCsvLines(parsed.data.blockedDates)
    .filter((value) => /^\d{4}-\d{2}-\d{2}$/.test(value))
    .map((value) => parseDateKey(value));

  const existing = await prisma.bookingSlotSetting.findFirst({
    orderBy: { updatedAt: "desc" },
  });

  const data = {
    slotDuration: parsed.data.slotDuration,
    dailyStart: parsed.data.dailyStart,
    dailyEnd: parsed.data.dailyEnd,
    capacity: parsed.data.capacity,
    blockedDates,
  };

  if (existing) {
    await prisma.bookingSlotSetting.update({
      where: { id: existing.id },
      data,
    });
  } else {
    await prisma.bookingSlotSetting.create({ data });
  }

  revalidateAdmin("/admin/settings", "/booking");
  return { ok: true, message: "Booking window saved." };
}

export async function changePasswordAction(
  formData: FormData,
): Promise<ActionResult> {
  const session = await assertAdminAction();
  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const admin = await prisma.adminUser.findUnique({
    where: { id: session.sub },
  });
  if (!admin) return { ok: false, error: "Admin account not found" };

  const matches = await compare(
    parsed.data.currentPassword,
    admin.passwordHash,
  );
  if (!matches) return { ok: false, error: "Current password is incorrect" };

  const passwordHash = await hash(parsed.data.newPassword, 12);
  await prisma.adminUser.update({
    where: { id: admin.id },
    data: { passwordHash },
  });

  console.info("[admin] password changed", { adminId: admin.id });
  return { ok: true, message: "Password updated." };
}
