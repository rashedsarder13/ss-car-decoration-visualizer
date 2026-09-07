import { z } from "zod";

export const appointmentStatusSchema = z.enum([
  "pending",
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
]);

export const updateAppointmentSchema = z.object({
  id: z.string().min(1),
  status: appointmentStatusSchema,
  notes: z.string().max(2000).optional(),
});

export const categorySchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  image: z.string().trim().optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const vehicleSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  sceneUrl: z.string().trim().optional(),
  configJson: z.string().trim().optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  categoryId: z.string().min(1),
  description: z.string().trim().max(2000).optional(),
  price: z.coerce.number().min(0).max(1_000_000),
  priceType: z.enum(["fixed", "starting_from", "estimate"]),
  images: z.string().trim().optional(),
  mappingConfig: z.string().trim().optional(),
  vehicleSlugs: z.string().trim().optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const gallerySchema = z.object({
  id: z.string().optional(),
  url: z.string().trim().min(1).max(500),
  caption: z.string().trim().max(200).optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const shopSettingsSchema = z.object({
  shopName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(5).max(40),
  email: z.string().trim().email(),
  address: z.string().trim().min(5).max(300),
  openingHours: z.string().trim().min(3).max(120),
  mapUrl: z.string().trim().url(),
  services: z.string().trim().max(2000).optional(),
});

export const bookingSettingsSchema = z.object({
  slotDuration: z.coerce.number().int().min(15).max(240),
  dailyStart: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
  dailyEnd: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
  capacity: z.coerce.number().int().min(1).max(20),
  blockedDates: z.string().trim().optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(8),
    newPassword: z.string().min(8).max(100),
    confirmPassword: z.string().min(8).max(100),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function parseJsonField(raw: string | undefined, label: string) {
  const value = raw?.trim();
  if (!value) return null;
  try {
    return JSON.parse(value) as unknown;
  } catch {
    throw new Error(`${label} must be valid JSON`);
  }
}

export function parseCsvLines(raw: string | undefined) {
  if (!raw?.trim()) return [] as string[];
  return raw
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}
