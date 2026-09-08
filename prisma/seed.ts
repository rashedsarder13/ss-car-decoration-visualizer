import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaClient, PriceType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@example.com";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "ChangeMeNow!123";

  const passwordHash = await hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { passwordHash },
    create: { email: adminEmail, passwordHash },
  });

  const vehicles = [
    {
      name: "Sedan",
      slug: "sedan",
      sortOrder: 1,
      sceneUrl: "/models/vehicles/sedan-v1.glb",
      configJson: {
        cameraPresets: {
          exterior: { position: [4, 2.2, 5], target: [0, 1, 0] },
          interior: { position: [0.2, 1.1, 0.8], target: [0, 1, 0] },
        },
        anchors: {
          driverSeat: "Seat_Driver",
          passengerSeat: "Seat_Passenger",
          frontFloor: "Floor_Front",
          steering: "Steering_Wheel",
          dashboard: "Dashboard_Top",
        },
      },
    },
    {
      name: "SUV",
      slug: "suv",
      sortOrder: 2,
      sceneUrl: "/models/vehicles/suv-v1.glb",
      configJson: {
        cameraPresets: {
          exterior: { position: [4.5, 2.4, 5.5], target: [0, 1.1, 0] },
          interior: { position: [0.2, 1.2, 0.9], target: [0, 1.1, 0] },
        },
        anchors: {
          driverSeat: "Seat_Driver",
          passengerSeat: "Seat_Passenger",
          frontFloor: "Floor_Front",
          steering: "Steering_Wheel",
          dashboard: "Dashboard_Top",
        },
      },
    },
    {
      name: "MPV / Microbus",
      slug: "mpv-microbus",
      sortOrder: 3,
      sceneUrl: "/models/vehicles/mpv-v1.glb",
      configJson: {
        cameraPresets: {
          exterior: { position: [5, 2.5, 6], target: [0, 1.2, 0] },
          interior: { position: [0.2, 1.3, 1], target: [0, 1.2, 0] },
        },
        anchors: {
          driverSeat: "Seat_Driver",
          passengerSeat: "Seat_Passenger",
          frontFloor: "Floor_Front",
          steering: "Steering_Wheel",
          dashboard: "Dashboard_Top",
        },
      },
    },
    {
      name: "Large SUV",
      slug: "large-suv",
      sortOrder: 4,
      isActive: true,
      sceneUrl: "/models/vehicles/large-suv-v1.glb",
      configJson: {
        cameraPresets: {
          exterior: { position: [5.2, 2.8, 6.2], target: [0, 1.3, 0] },
        },
        anchors: {
          driverSeat: "Seat_Driver",
          frontFloor: "Floor_Front",
          steering: "Steering_Wheel",
          dashboard: "Dashboard_Top",
        },
      },
    },
    {
      name: "Pickup",
      slug: "pickup",
      sortOrder: 5,
      sceneUrl: "/models/vehicles/pickup-v1.glb",
      configJson: {
        cameraPresets: {
          exterior: { position: [5, 2.6, 6], target: [0, 1.2, 0] },
        },
        anchors: {
          driverSeat: "Seat_Driver",
          frontFloor: "Floor_Front",
          steering: "Steering_Wheel",
          dashboard: "Dashboard_Top",
        },
      },
    },
  ];

  for (const vehicle of vehicles) {
    await prisma.vehicleCategory.upsert({
      where: { slug: vehicle.slug },
      update: {
        name: vehicle.name,
        sceneUrl: vehicle.sceneUrl,
        configJson: vehicle.configJson,
        sortOrder: vehicle.sortOrder,
        isActive: vehicle.isActive ?? true,
      },
      create: vehicle,
    });
  }

  const categories = [
    { name: "Seat Covers", slug: "seat-covers", sortOrder: 1 },
    { name: "Floor Mats", slug: "floor-mats", sortOrder: 2 },
    { name: "Steering Covers", slug: "steering-covers", sortOrder: 3 },
    { name: "Dashboard Mats", slug: "dashboard-mats", sortOrder: 4 },
    { name: "Lighting", slug: "lighting", sortOrder: 5 },
    { name: "Audio", slug: "audio", sortOrder: 6 },
    { name: "Cameras", slug: "cameras", sortOrder: 7 },
    { name: "Interior Accessories", slug: "interior-accessories", sortOrder: 8 },
    { name: "Exterior Accessories", slug: "exterior-accessories", sortOrder: 9 },
  ];

  for (const category of categories) {
    await prisma.accessoryCategory.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
  }

  const sedan = await prisma.vehicleCategory.findUniqueOrThrow({
    where: { slug: "sedan" },
  });
  const suv = await prisma.vehicleCategory.findUniqueOrThrow({
    where: { slug: "suv" },
  });
  const mpv = await prisma.vehicleCategory.findUniqueOrThrow({
    where: { slug: "mpv-microbus" },
  });
  const largeSuv = await prisma.vehicleCategory.findUniqueOrThrow({
    where: { slug: "large-suv" },
  });
  const pickup = await prisma.vehicleCategory.findUniqueOrThrow({
    where: { slug: "pickup" },
  });
  const seatCovers = await prisma.accessoryCategory.findUniqueOrThrow({
    where: { slug: "seat-covers" },
  });
  const floorMats = await prisma.accessoryCategory.findUniqueOrThrow({
    where: { slug: "floor-mats" },
  });
  const steering = await prisma.accessoryCategory.findUniqueOrThrow({
    where: { slug: "steering-covers" },
  });

  const allVehicleIds = [sedan.id, suv.id, mpv.id, largeSuv.id, pickup.id];
  const interiorVehicleIds = [sedan.id, suv.id, mpv.id];

  const identityTransform = {
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
  };

  const sampleProducts = [
    {
      name: "Premium Black Seat Cover",
      slug: "premium-black-seat-cover",
      categoryId: seatCovers.id,
      description: "Representative full-set seat cover preview for most vehicle types.",
      price: 8500,
      priceType: PriceType.estimate,
      images: ["/images/products/seat-cover-black.jpg"],
      sortOrder: 1,
      mappingConfig: {
        type: "mesh",
        targetAnchor: "driverSeat",
        asset: "/models/accessories/seat-cover/seat-cover-black-v1.glb",
      },
      vehicleSlugs: ["sedan", "suv", "mpv-microbus", "large-suv", "pickup"],
      mappings: allVehicleIds.map((vehicleCategoryId) => ({
        vehicleCategoryId,
        targetAnchor: "driverSeat",
        assetUrl: "/models/accessories/seat-cover/seat-cover-black-v1.glb",
        transformJson: identityTransform,
      })),
    },
    {
      name: "All-Weather Floor Mat Set",
      slug: "all-weather-floor-mat-set",
      categoryId: floorMats.id,
      description: "Front and rear floor mat set for everyday use.",
      price: 3200,
      priceType: PriceType.starting_from,
      images: ["/images/products/floor-mats.jpg"],
      sortOrder: 2,
      mappingConfig: {
        type: "mesh",
        targetAnchor: "frontFloor",
        asset: "/models/accessories/floor-mats/floor-mats-v1.glb",
      },
      vehicleSlugs: ["sedan", "suv", "mpv-microbus", "large-suv", "pickup"],
      mappings: allVehicleIds.map((vehicleCategoryId) => ({
        vehicleCategoryId,
        targetAnchor: "frontFloor",
        assetUrl: "/models/accessories/floor-mats/floor-mats-v1.glb",
        transformJson: identityTransform,
      })),
    },
    {
      name: "Leather Steering Cover",
      slug: "leather-steering-cover",
      categoryId: steering.id,
      description: "Stitched leather-style steering cover preview.",
      price: 1500,
      priceType: PriceType.fixed,
      images: ["/images/products/steering-cover.jpg"],
      sortOrder: 3,
      mappingConfig: {
        type: "mesh",
        targetAnchor: "steering",
        asset: "/models/accessories/steering-cover/steering-cover-v1.glb",
      },
      vehicleSlugs: ["sedan", "suv", "mpv-microbus"],
      mappings: interiorVehicleIds.map((vehicleCategoryId) => ({
        vehicleCategoryId,
        targetAnchor: "steering",
        assetUrl: "/models/accessories/steering-cover/steering-cover-v1.glb",
        transformJson: identityTransform,
      })),
    },
  ];

  for (const product of sampleProducts) {
    const { vehicleSlugs, mappings, ...data } = product;
    const vehicleCategories = await prisma.vehicleCategory.findMany({
      where: { slug: { in: vehicleSlugs } },
      select: { id: true },
    });

    const saved = await prisma.product.upsert({
      where: { slug: data.slug },
      update: {
        ...data,
        vehicleCategories: { set: vehicleCategories },
      },
      create: {
        ...data,
        vehicleCategories: { connect: vehicleCategories },
      },
    });

    for (const mapping of mappings) {
      await prisma.productMapping.upsert({
        where: {
          productId_vehicleCategoryId_targetAnchor: {
            productId: saved.id,
            vehicleCategoryId: mapping.vehicleCategoryId,
            targetAnchor: mapping.targetAnchor,
          },
        },
        update: {
          assetUrl: mapping.assetUrl,
          transformJson: mapping.transformJson,
        },
        create: {
          productId: saved.id,
          ...mapping,
        },
      });
    }
  }

  await prisma.bookingSlotSetting.deleteMany();
  await prisma.bookingSlotSetting.create({
    data: {
      slotDuration: 60,
      dailyStart: "09:00",
      dailyEnd: "20:00",
      capacity: 1,
      blockedDates: [],
    },
  });

  const shopDefaults: Array<{ key: string; value: unknown }> = [
    { key: "shopName", value: "Spectra Drive" },
    { key: "phone", value: "+8801000000000" },
    { key: "email", value: process.env.SHOP_EMAIL ?? "shop@example.com" },
    {
      key: "address",
      value: "12 Neon Boulevard, Auto District — replace with your shop address",
    },
    {
      key: "openingHours",
      value: "Sat–Thu 9:00 AM – 8:00 PM",
    },
    {
      key: "mapUrl",
      value: process.env.NEXT_PUBLIC_MAP_URL ?? "https://maps.google.com",
    },
    {
      key: "services",
      value: [
        "Seat covers & interior upgrades",
        "Floor mats, steering & dashboard mats",
        "Lighting, audio & camera kits",
        "Professional installation appointments",
      ],
    },
  ];

  for (const setting of shopDefaults) {
    await prisma.shopSetting.upsert({
      where: { key: setting.key },
      update: { value: setting.value as object },
      create: { key: setting.key, value: setting.value as object },
    });
  }

  const galleryImages = [
    {
      url: "/images/gallery/workshop-bay.jpg",
      caption: "Installation bay",
      sortOrder: 1,
    },
    {
      url: "/images/gallery/interior-detail.jpg",
      caption: "Interior detailing",
      sortOrder: 2,
    },
    {
      url: "/images/gallery/seat-work.jpg",
      caption: "Seat cover fitting",
      sortOrder: 3,
    },
    {
      url: "/images/gallery/finished-cabin.jpg",
      caption: "Finished cabin preview",
      sortOrder: 4,
    },
  ];

  await prisma.galleryImage.deleteMany({});

  await prisma.galleryImage.createMany({
    data: galleryImages.map((image) => ({
      ...image,
      isActive: true,
    })),
  });

  console.log("Seed complete.");
  console.log(`Admin login: ${adminEmail}`);
  console.log("Change the default admin password after first login.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
