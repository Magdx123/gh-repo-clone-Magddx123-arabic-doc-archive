import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";

/**
 * Postimg.cc API Router
 * Handles fetching and importing documents from postimg.cc galleries
 */

interface PostimgImage {
  id: string;
  url: string;
  title: string;
}

/**
 * Extract gallery ID from postimg.cc URL
 */
function extractGalleryId(url: string): string | null {
  const match = url.match(/postimg\.cc\/gallery\/([a-zA-Z0-9]+)/);
  return match ? match[1] : null;
}

/**
 * Fetch images from a postimg.cc gallery using web scraping
 * Note: This is a simplified implementation. For production, consider using a dedicated API.
 */
async function fetchPostimgGallery(galleryUrl: string): Promise<PostimgImage[]> {
  try {
    const galleryId = extractGalleryId(galleryUrl);
    if (!galleryId) {
      throw new Error("Invalid postimg.cc gallery URL");
    }

    // Attempt to fetch from the public gallery page
    const response = await fetch(`https://postimg.cc/gallery/${galleryId}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch gallery: ${response.statusText}`);
    }

    const html = await response.text();

    // Extract image URLs from the HTML
    // Look for image URLs in the format https://i.postimg.cc/...
    const imageRegex = /https:\/\/i\.postimg\.cc\/[a-zA-Z0-9]+\/[^"'\s]+\.(jpg|png|jpeg|gif|webp)/gi;
    const matches = html.match(imageRegex) || [];

    // Remove duplicates
    const uniqueUrls = Array.from(new Set(matches));

    return uniqueUrls.map((url, index) => ({
      id: `postimg_${index}`,
      url,
      title: `وثيقة ${index + 1}`,
    }));
  } catch (error) {
    console.error("Error fetching postimg gallery:", error);
    throw new Error("فشل تحميل المستندات من postimg.cc");
  }
}

/**
 * Infer document category from URL
 */
function inferCategory(url: string): string | null {
  const combined = url.toLowerCase();

  if (combined.includes("wqf")) return "waqf";
  if (combined.includes("wkalh")) return "wakala";
  if (combined.includes("shraʾ")) return "shira";
  if (combined.includes("myrath")) return "mirath";
  if (combined.includes("ijara")) return "ijara";

  return null;
}

export const postimgRouter = router({
  /**
   * Import documents from a postimg.cc gallery
   */
  importGallery: protectedProcedure
    .input(z.object({
      galleryUrl: z.string().url(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // Fetch images from the gallery
        const images = await fetchPostimgGallery(input.galleryUrl);

        if (images.length === 0) {
          throw new Error("لم يتم العثور على صور في المعرض");
        }

        // Convert to document format
        const documents = images.map((img) => ({
          userId: ctx.user.id,
          title: img.title,
          imageUrl: img.url,
          category: inferCategory(img.url),
          postimgId: img.id,
        }));

        // Save to database
        await db.createDocuments(documents);

        return {
          success: true,
          count: documents.length,
          message: `تم استيراد ${documents.length} وثيقة بنجاح`,
        };
      } catch (error: any) {
        console.error("Error importing gallery:", error);
        throw new Error(error.message || "فشل استيراد المستندات");
      }
    }),

  /**
   * Fetch gallery preview (first few images)
   */
  previewGallery: protectedProcedure
    .input(z.object({
      galleryUrl: z.string().url(),
    }))
    .query(async ({ input }) => {
      try {
        const images = await fetchPostimgGallery(input.galleryUrl);
        return {
          success: true,
          count: images.length,
          preview: images.slice(0, 5), // First 5 images
        };
      } catch (error: any) {
        throw new Error(error.message || "فشل تحميل معاينة المعرض");
      }
    }),
});
