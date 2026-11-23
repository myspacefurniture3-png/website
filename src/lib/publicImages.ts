import type { GalleryItem } from '@/lib/types'
import { NEW_COLLECTION_ASSET_FILES } from '@/lib/newCollectionAssets'

/**
 * Prefer trusting public URL paths in production.
 * existsSync can fail on some serverless runtimes even when /public assets are deployed.
 */
export function publicImageExists(src: string) {
  if (!src) return false
  if (/^https?:\/\//.test(src) || src.startsWith('//')) return true
  if (!src.startsWith('/')) return false

  // Known static folders shipped with the app — always allow
  if (
    src.startsWith('/Website/') ||
    src.startsWith('/homepage/') ||
    src.startsWith('/new/') ||
    src.startsWith('/products/') ||
    src.startsWith('/images/') ||
    src.startsWith('/videos/') ||
    src.startsWith('/logo') ||
    src.startsWith('/favicon') ||
    src.startsWith('/icons/') ||
    src.startsWith('/apple-') ||
    src.endsWith('.svg') ||
    src.endsWith('.png') ||
    src.endsWith('.PNG') ||
    src.endsWith('.jpg') ||
    src.endsWith('.jpeg') ||
    src.endsWith('.webp') ||
    src.endsWith('.gif') ||
    src.endsWith('.mp4')
  ) {
    return true
  }

  return true
}

export function filterAvailableImages(images: GalleryItem[], limit?: number) {
  const available = images.filter((item) => item?.src && publicImageExists(item.src))
  return typeof limit === 'number' ? available.slice(0, limit) : available
}

/** Smaller Sanity rendition so collection grids can load every photo. */
export function sizedImage(src: string, width: number) {
  if (!src.includes('cdn.sanity.io/images/')) return src
  const base = src.split('?')[0]
  return `${base}?w=${width}&auto=format&q=75&fit=max`
}

/** Collection pages use the new photo set only. */
export function isCollectionPhoto(src: string) {
  if (!src) return false
  const path = src.startsWith('http') ? src.replace(/^https?:\/\/[^/]+/i, '') : src
  if (path.split('?')[0].startsWith('/new/')) return true
  const assetFile = src.match(/cdn\.sanity\.io\/images\/[^/]+\/[^/]+\/([^/?#]+)/i)?.[1]
  return Boolean(assetFile && NEW_COLLECTION_ASSET_FILES.has(assetFile))
}

/** Photos a collection page should show from the new set. */
export function collectionImages(category: {
  title: string
  heroImage?: string
  gallery?: GalleryItem[]
}): GalleryItem[] {
  const gallery = (category.gallery || []).filter((item) => isCollectionPhoto(item.src))
  const hero =
    category.heroImage &&
    isCollectionPhoto(category.heroImage) &&
    !gallery.some((item) => item.src === category.heroImage)
      ? [{ src: category.heroImage, alt: category.title }]
      : []
  return filterAvailableImages([...hero, ...gallery])
}
