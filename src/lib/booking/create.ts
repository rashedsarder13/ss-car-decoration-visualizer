import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  assertSlotAvailable,
  BookingAvailabilityError,
} from "@/lib/availability/query";
import { parseDateKey } from "@/lib/availability/slots";
import { getProductsForVehicle } from "@/lib/catalog/products";
import { sumEstimatedTotal } from "@/lib/pricing/estimate";
import { getVehicleBySlug } from "@/lib/vehicles/public";
import type { CreateAppointmentInput } from "@/lib/validation/booking";

function createBookingCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `CAV-${suffix}`;
}

export type CreatedAppointment = {
  id: string;
  bookingCode: string;
  customerName: string;
  phone: string;
  email: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  notes: string | null;
  estimatedTotal: number;
  vehicleName: string | null;
  vehicleSlug: string | null;
  selectedItems: Array<{
    id: string;
    name: string;
    categoryName: string;
    price: number;
    priceType: string;
  }>;
  emailStatus: string;
};

export async function createAppointment(
  input: CreateAppointmentInput,
): Promise<CreatedAppointment> {
  const vehicle = await getVehicleBySlug(input.vehicleSlug);
  if (!vehicle) {
    throw new BookingAvailabilityError(
      "Selected vehicle category is unavailable.",
    );
  }

  const catalog = await getProductsForVehicle(input.vehicleSlug);
  const selected = catalog.filter((product) =>
    input.productIds.includes(product.id),
  );

  if (selected.length !== input.productIds.length) {
    throw new BookingAvailabilityError(
      "One or more selected products are unavailable for this vehicle.",
    );
  }

  const estimatedTotal = sumEstimatedTotal(selected);
  const { settings, endTime } = await assertSlotAvailable({
    dateKey: input.date,
    startTime: input.startTime,
  });

  const selectedItemsJson = selected.map((product) => ({
    id: product.id,
    name: product.name,
    slug: product.slug,
    categoryName: product.categoryName,
    categorySlug: product.categorySlug,
    price: product.price,
    priceType: product.priceType,
  }));

  const dateValue = parseDateKey(input.date);

  let vehicleCategoryId: string | null = null;
  try {
    const dbVehicle = await prisma.vehicleCategory.findUnique({
      where: { slug: input.vehicleSlug },
      select: { id: true },
    });
    vehicleCategoryId = dbVehicle?.id ?? null;
  } catch {
    vehicleCategoryId = null;
  }

  try {
    const created = await prisma.$transaction(
      async (tx) => {
        const bookedCount = await tx.appointment.count({
          where: {
            date: dateValue,
            startTime: input.startTime,
            status: { not: "cancelled" },
          },
        });

        if (bookedCount >= settings.capacity) {
          throw new BookingAvailabilityError(
            "That time slot was just taken. Please choose another.",
          );
        }

        let bookingCode = createBookingCode();
        for (let attempt = 0; attempt < 5; attempt += 1) {
          const existing = await tx.appointment.findUnique({
            where: { bookingCode },
            select: { id: true },
          });
          if (!existing) break;
          bookingCode = createBookingCode();
        }

        return tx.appointment.create({
          data: {
            bookingCode,
            customerName: input.customerName,
            phone: input.phone,
            email: input.email,
            vehicleCategoryId,
            selectedItemsJson,
            estimatedTotal,
            date: dateValue,
            startTime: input.startTime,
            endTime,
            status: "confirmed",
            notes: input.notes || null,
            emailStatus: "pending",
          },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );

    const appointment: CreatedAppointment = {
      id: created.id,
      bookingCode: created.bookingCode,
      customerName: created.customerName,
      phone: created.phone,
      email: created.email,
      date: input.date,
      startTime: created.startTime,
      endTime: created.endTime,
      status: created.status,
      notes: created.notes,
      estimatedTotal,
      vehicleName: vehicle.name,
      vehicleSlug: vehicle.slug,
      selectedItems: selectedItemsJson,
      emailStatus: created.emailStatus,
    };

    const { sendBookingConfirmationEmails } = await import(
      "@/lib/email/booking-confirmation"
    );
    const emailResult = await sendBookingConfirmationEmails(appointment);

    return {
      ...appointment,
      emailStatus: emailResult.emailStatus,
    };
  } catch (error) {
    if (error instanceof BookingAvailabilityError) throw error;
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2034"
    ) {
      throw new BookingAvailabilityError(
        "That time slot was just taken. Please choose another.",
      );
    }
    throw error;
  }
}

export async function getAppointmentByCode(
  bookingCode: string,
): Promise<CreatedAppointment | null> {
  try {
    const row = await prisma.appointment.findUnique({
      where: { bookingCode },
      include: {
        vehicleCategory: { select: { name: true, slug: true } },
      },
    });
    if (!row) return null;

    const selectedItems = Array.isArray(row.selectedItemsJson)
      ? (row.selectedItemsJson as CreatedAppointment["selectedItems"])
      : [];

    return {
      id: row.id,
      bookingCode: row.bookingCode,
      customerName: row.customerName,
      phone: row.phone,
      email: row.email,
      date: row.date.toISOString().slice(0, 10),
      startTime: row.startTime,
      endTime: row.endTime,
      status: row.status,
      notes: row.notes,
      estimatedTotal: Number(row.estimatedTotal),
      vehicleName: row.vehicleCategory?.name ?? null,
      vehicleSlug: row.vehicleCategory?.slug ?? null,
      selectedItems,
      emailStatus: row.emailStatus,
    };
  } catch {
    return null;
  }
}
