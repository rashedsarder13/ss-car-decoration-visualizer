import { prisma } from "@/lib/db";

export type PublicCategory = {
  id: string;
  name: string;
  slug: string;
  image: string | null;
};

export type PublicGalleryImage = {
  id: string;
  url: string;
  caption: string | null;
};

const fallbackCategories: PublicCategory[] = [
  { id: "seat-covers", name: "Seat Covers", slug: "seat-covers", image: null },
  { id: "floor-mats", name: "Floor Mats", slug: "floor-mats", image: null },
  {
    id: "steering-covers",
    name: "Steering Covers",
    slug: "steering-covers",
    image: null,
  },
  { id: "lighting", name: "Lighting", slug: "lighting", image: null },
  { id: "audio", name: "Audio", slug: "audio", image: null },
  { id: "cameras", name: "Cameras", slug: "cameras", image: null },
];

const fallbackGallery: PublicGalleryImage[] = [
  {
    id: "g1",
    url: "/images/gallery/workshop-bay.jpg",
    caption: "Installation bay",
  },
  {
    id: "g2",
    url: "/images/gallery/interior-detail.jpg",
    caption: "Interior detailing",
  },
  {
    id: "g3",
    url: "/images/gallery/seat-work.jpg",
    caption: "Seat cover fitting",
  },
  {
    id: "g4",
    url: "/images/gallery/finished-cabin.jpg",
    caption: "Finished cabin preview",
  },
];

export async function getPopularCategories(
  limit = 6,
): Promise<PublicCategory[]> {
  try {
    const categories = await prisma.accessoryCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      take: limit,
      select: { id: true, name: true, slug: true, image: true },
    });
    return categories.length > 0 ? categories : fallbackCategories.slice(0, limit);
  } catch {
    return fallbackCategories.slice(0, limit);
  }
}

export async function getGalleryImages(
  limit?: number,
): Promise<PublicGalleryImage[]> {
  try {
    const images = await prisma.galleryImage.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      take: limit,
      select: { id: true, url: true, caption: true },
    });
    return images.length > 0 ? images : fallbackGallery.slice(0, limit);
  } catch {
    return fallbackGallery.slice(0, limit);
  }
}
