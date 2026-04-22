/**
 * Postimg.cc Gallery Loader
 * Fetches images from a public postimg.cc gallery
 */

export interface PostimgImage {
  id: string;
  url: string;
  title: string;
}

/**
 * Extract gallery ID from postimg.cc URL
 * Example: https://postimg.cc/gallery/BsxQxbC -> BsxQxbC
 */
function extractGalleryId(url: string): string | null {
  const match = url.match(/postimg\.cc\/gallery\/([a-zA-Z0-9]+)/);
  return match ? match[1] : null;
}

/**
 * Fetch images from a postimg.cc gallery
 * This uses the public gallery API
 */
export async function fetchPostimgGallery(galleryUrl: string): Promise<PostimgImage[]> {
  try {
    const galleryId = extractGalleryId(galleryUrl);
    if (!galleryId) {
      throw new Error("Invalid postimg.cc gallery URL");
    }

    // Postimg.cc API endpoint for gallery
    const apiUrl = `https://postimg.cc/api/gallery/${galleryId}`;

    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch gallery: ${response.statusText}`);
    }

    const data = await response.json();

    // Parse the response and extract image URLs
    // The API structure may vary, so we handle different formats
    if (data.images && Array.isArray(data.images)) {
      return data.images.map((img: any, index: number) => ({
        id: img.id || `img_${index}`,
        url: img.url || img.image_url || img.thumb_url,
        title: img.title || img.name || `صورة ${index + 1}`,
      }));
    }

    // Fallback: if the response has a different structure
    if (Array.isArray(data)) {
      return data.map((img: any, index: number) => ({
        id: img.id || `img_${index}`,
        url: img.url || img.image_url || img.thumb_url,
        title: img.title || img.name || `صورة ${index + 1}`,
      }));
    }

    throw new Error("Unexpected API response format");
  } catch (error) {
    console.error("Error fetching postimg gallery:", error);
    throw error;
  }
}

/**
 * Fetch user's galleries from postimg.cc
 * This requires the user's profile page to be publicly accessible
 */
export async function fetchPostimgUserGalleries(username: string): Promise<string[]> {
  try {
    // Postimg.cc user profile URL
    const profileUrl = `https://postimg.cc/user/${username}`;

    const response = await fetch(profileUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch user profile: ${response.statusText}`);
    }

    const html = await response.text();

    // Extract gallery URLs from the HTML
    // Look for gallery links in the format /gallery/XXXXX
    const galleryRegex = /\/gallery\/([a-zA-Z0-9]+)/g;
    const matches = html.matchAll(galleryRegex);
    const galleryIds = new Set<string>();

    for (const match of matches) {
      galleryIds.add(match[1]);
    }

    return Array.from(galleryIds).map(id => `https://postimg.cc/gallery/${id}`);
  } catch (error) {
    console.error("Error fetching user galleries:", error);
    throw error;
  }
}

/**
 * Infer document category from image URL or title
 */
export function inferCategory(url: string, title: string): string | null {
  const combined = (url + " " + title).toLowerCase();

  if (combined.includes("wqf") || combined.includes("وقف")) return "waqf";
  if (combined.includes("wkalh") || combined.includes("وكال")) return "wakala";
  if (combined.includes("shraʾ") || combined.includes("شراء")) return "shira";
  if (combined.includes("myrath") || combined.includes("ميراث")) return "mirath";
  if (combined.includes("اجارة") || combined.includes("ijara")) return "ijara";

  return null;
}
