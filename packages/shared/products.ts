// packages/shared/products.ts

export type Product = {
  id: number;
  title: string;
  description: string;
  price: number;
  inStock: boolean;
  slug: string;
  media: string[];
  detailMedia: string[];
  category: string;
};

const STRAPI_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:1337";

const API_URL = `${STRAPI_URL}/api/products?populate=*`;

export async function fetchProducts(): Promise<Product[]> {
  try {
    const res = await fetch(API_URL);

    if (!res.ok) {
      throw new Error(`Failed to fetch products. Status: ${res.status}`);
    }

    const json = await res.json();

    const products: Product[] = (json.data || []).map((item: any) => {
      const mediaUrls: string[] = (item.media ?? [])
        .map((m: any) => {
          const url = m?.url;
          return url
            ? url.startsWith("http")
              ? url
              : `${STRAPI_URL}${url}`
            : null;
        })
        .filter(Boolean) as string[];

      const detailUrls: string[] = (item.detailMedia ?? [])
        .map((m: any) => {
          const url = m?.url;
          return url
            ? url.startsWith("http")
              ? url
              : `${STRAPI_URL}${url}`
            : null;
        })
        .filter(Boolean) as string[];

      return {
        id: item.id,
        title: item.title || "No title",
        description: item.description || "",
        price: item.price || 0,
        inStock: item.inStock ?? false,
        slug: item.slug || "",
        media: mediaUrls,
        detailMedia: detailUrls,
        category: item.category || "Uncategorized",
      };
    });

    return products;
  } catch (err: any) {
    console.error("Error fetching products:", err);
    return [];
  }
}

export async function fetchProduct(slug: string): Promise<Product | null> {
  const res = await fetch(
    `${STRAPI_URL}/api/products?filters[slug][$eq]=${slug}&populate=*`
  );

  if (!res.ok) throw new Error("Failed to fetch product");

  const json = await res.json();
  const item = json.data?.[0];
  if (!item) return null;

  const attrs = item.attributes ?? item;
  const mediaField = attrs.media?.data ?? attrs.media ?? [];
  const detailMediaField = attrs.detailMedia?.data ?? attrs.detailMedia ?? [];

  const toUrls = (field: any[]) =>
    Array.isArray(field)
      ? field
        .map((m) => {
          const url = m?.attributes?.url ?? m?.url;
          return url
            ? url.startsWith("http")
              ? url
              : `${STRAPI_URL}${url}`
            : null;
        })
        .filter(Boolean)
      : [];

  return {
    id: item.id,
    slug: attrs.slug,
    title: attrs.title,
    description: attrs.description,
    price: attrs.price,
    inStock: attrs.inStock,
    category: attrs.category,
    media: toUrls(mediaField),
    detailMedia: toUrls(detailMediaField),
  };
}

// ============================================================================
// ANALYTICS TRACKING
// ============================================================================
// These functions should only be called from CLIENT components ('use client')
// ============================================================================

/**
 * Track when a product is viewed (for product detail pages)
 * 
 * IMPORTANT: Call this from a client component with 'use client' directive
 * 
 * @example
 * 'use client';
 * import { trackViewProduct } from '@/packages/shared/products';
 * 
 * useEffect(() => {
 *   trackViewProduct(product);
 * }, [product]);
 */
export function trackViewProduct(product: Product): void {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', 'product_view', {
      product_id: product.id.toString(),
      product_name: product.title,
      price: product.price,
      currency: 'SEK',
    });

    // Debug log
    console.log('🔍 Tracked product view:', product.title);
  } else {
    console.warn('⚠️ gtag not available. Make sure GoogleAnalytics component is loaded.');
  }
}

/**
 * Track when a product is added to cart
 * 
 * IMPORTANT: Call this from a client component with 'use client' directive
 * 
 * @example
 * 'use client';
 * import { trackAddToCart } from '@/packages/shared/products';
 * 
 * const handleClick = () => {
 *   trackAddToCart(product, 1);
 * };
 */
export function trackAddToCart(product: Product, quantity: number = 1): void {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', 'add_to_cart', {
      product_id: product.id.toString(),
      product_name: product.title,
      price: product.price,
      quantity: quantity,
      currency: 'SEK',
    });

    // Debug log
    console.log('🛒 Tracked add to cart:', product.title, 'x', quantity);
  } else {
    console.warn('⚠️ gtag not available. Make sure GoogleAnalytics component is loaded.');
  }
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    gtag?: (
      command: 'config' | 'event' | 'js' | 'set',
      targetId: string | Date,
      config?: Record<string, any>
    ) => void;
    dataLayer?: any[];
  }
}










/* export type Product = {
  id: number;
  title: string;
  description: string;
  price: number;
  inStock: boolean;
  slug: string;
  media: string[];
  detailMedia: string[];
  category: string;
};

const STRAPI_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:1337";

const API_URL = `${STRAPI_URL}/api/products?populate=*`;

export async function fetchProducts(): Promise<Product[]> {
  try {
    const res = await fetch(API_URL);

    if (!res.ok) {
      throw new Error(`Failed to fetch products. Status: ${res.status}`);
    }

    const json = await res.json();

    const products: Product[] = (json.data || []).map((item: any) => {
      const mediaUrls: string[] = (item.media ?? [])
        .map((m: any) => {
          const url = m?.url;
          return url
            ? url.startsWith("http")
              ? url
              : `${STRAPI_URL}${url}`
            : null;
        })
        .filter(Boolean) as string[];

      const detailUrls: string[] = (item.detailMedia ?? [])
        .map((m: any) => {
          const url = m?.url;
          return url
            ? url.startsWith("http")
              ? url
              : `${STRAPI_URL}${url}`
            : null;
        })
        .filter(Boolean) as string[];

      return {
        id: item.id,
        title: item.title || "No title",
        description: item.description || "",
        price: item.price || 0,
        inStock: item.inStock ?? false,
        slug: item.slug || "",
        media: mediaUrls,
        detailMedia: detailUrls,
        category: item.category || "Uncategorized",
      };
    });

    return products;
  } catch (err: any) {
    console.error("Error fetching products:", err);
    return [];
  }
}

export async function fetchProduct(slug: string): Promise<Product | null> {
  const res = await fetch(
    `${STRAPI_URL}/api/products?filters[slug][$eq]=${slug}&populate=*`,
   
  );

  if (!res.ok) throw new Error("Failed to fetch product");

  const json = await res.json();
  const item = json.data?.[0];
  if (!item) return null;

  const attrs = item.attributes ?? item;
  const mediaField = attrs.media?.data ?? attrs.media ?? [];
  const detailMediaField = attrs.detailMedia?.data ?? attrs.detailMedia ?? [];

  const toUrls = (field: any[]) =>
    Array.isArray(field)
      ? field
          .map((m) => {
            const url = m?.attributes?.url ?? m?.url;
            return url
              ? url.startsWith("http")
                ? url
                : `${STRAPI_URL}${url}`
              : null;
          })
          .filter(Boolean)
      : [];

  return {
    id: item.id,
    slug: attrs.slug,
    title: attrs.title,
    description: attrs.description,
    price: attrs.price,
    inStock: attrs.inStock,
    category: attrs.category,
    media: toUrls(mediaField),
    detailMedia: toUrls(detailMediaField),
  };
}
 */