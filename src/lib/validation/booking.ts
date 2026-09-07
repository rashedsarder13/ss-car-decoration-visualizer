import { z } from "zod";

export const createAppointmentSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Enter your full name")
    .max(120, "Name is too long"),
  phone: z
    .string()
    .trim()
    .min(8, "Enter a valid phone number")
    .max(30, "Phone number is too long")
    .regex(/^[+0-9()\-\s]+$/, "Phone number contains invalid characters"),
  email: z.string().trim().email("Enter a valid email address"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date"),
  startTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Choose a valid time slot"),
  vehicleSlug: z.string().trim().min(1, "Select a vehicle category"),
  productIds: z.array(z.string().trim().min(1)).max(50),
  notes: z.string().trim().max(1000).optional().default(""),
});

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
