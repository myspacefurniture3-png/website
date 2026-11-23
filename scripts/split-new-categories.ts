/**
 * Move vanities, recliners, and box beds into their own Sanity collections.
 *   npx tsx scripts/split-new-categories.ts
 */
import { createClient } from '@sanity/client'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), '.env.local')
  if (!existsSync(envPath)) return
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq === -1) continue
    const key = trimmed.slice(0, eq).trim()
    let value = trimmed.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (!process.env[key]) process.env[key] = value
  }
}

loadEnvLocal()

const token = process.env.SANITY_API_WRITE_TOKEN?.trim()
if (!token) {
  console.error('Set SANITY_API_WRITE_TOKEN in .env.local')
  process.exit(1)
}

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'p3lp3hwm',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token,
  useCdn: false,
})

type GalleryItem = {
  _key?: string
  _type?: string
  alt?: string
  localSrc?: string
  asset?: { _ref?: string; _type?: string }
}

const groups = JSON.parse(readFileSync(resolve('tmp-sheets/by-category.json'), 'utf8')) as {
  bed: string[]
  sofa: string[]
}
const uploads = JSON.parse(readFileSync(resolve('tmp-sheets/sanity-uploads.json'), 'utf8')) as Record<
  string,
  { id: string }
>

const VANITY_BED = [1, 2, 11, 16, 24, 29, 30, 35, 36, 41, 42, 43, 44, 48, 53, 62, 64, 65, 68, 69, 72, 83, 107, 108, 120, 123, 124, 132, 133, 134, 140, 143, 146, 173, 176, 185, 186, 190, 194, 200]
const VANITY_SOFA = [60, 89, 90]
const RECLINER_SOFA = [30, 45, 49, 51, 70, 76, 78, 93, 97, 98, 101, 110, 113, 130, 131, 137, 148, 163, 171]
const BOX_BED = [5, 6, 9, 17, 20, 22, 32, 49, 50, 57, 60, 67, 70, 85, 86, 88, 89, 93, 96, 97, 112, 129, 144, 154, 156, 166, 170, 178, 181, 182, 183, 192, 195, 196, 199, 204, 207, 211, 213, 214]
const BOX_SOFA = [111, 162]

function files(group: 'bed' | 'sofa', indexes: number[]) {
  return indexes.map((index) => {
    const file = groups[group][index]
    if (!file) throw new Error(`Missing ${group} photo ${index}`)
    return file
  })
}

const destinations = {
  vanities: {
    title: 'Vanities',
    subtitle: 'Lighted vanity desks and makeup stations.',
    order: 6,
    files: [...files('bed', VANITY_BED), ...files('sofa', VANITY_SOFA)],
  },
  recliners: {
    title: 'Recliners',
    subtitle: 'Reclining chairs, console loveseats, and massage chairs.',
    order: 7,
    files: files('sofa', RECLINER_SOFA),
  },
  'box-beds': {
    title: 'Box Beds',
    subtitle: 'Storage beds and lift-up box beds.',
    order: 8,
    files: [...files('bed', BOX_BED), ...files('sofa', BOX_SOFA)],
  },
} as const

const assetToSlug = new Map<string, keyof typeof destinations>()
for (const [slug, category] of Object.entries(destinations) as [keyof typeof destinations, (typeof destinations)[keyof typeof destinations]][]) {
  for (const file of category.files) {
    const assetId = uploads[file]?.id
    if (!assetId) throw new Error(`No Sanity asset for ${file}`)
    if (assetToSlug.has(assetId)) throw new Error(`Photo assigned twice: ${file}`)
    assetToSlug.set(assetId, slug)
  }
}

function galleryItem(assetId: string, slug: string, index: number): GalleryItem {
  return {
    _type: 'image',
    _key: `${slug}${index}`,
    alt: destinations[slug].title,
    asset: { _type: 'reference', _ref: assetId },
  }
}

async function main() {
  const docs = await client.fetch<{ _id: string; slug: string; gallery?: GalleryItem[] }[]>(
    `*[_type == "category" && defined(slug.current)]{_id, "slug": slug.current, gallery}`,
    {},
    { perspective: 'raw' }
  )

  const moved = new Map<string, GalleryItem>()
  for (const doc of docs) {
    if (doc.slug in destinations) continue
    const gallery = doc.gallery || []
    const keep: GalleryItem[] = []
    let removed = 0
    for (const item of gallery) {
      const dest = item.asset?._ref ? assetToSlug.get(item.asset._ref) : undefined
      if (dest) {
        moved.set(item.asset!._ref!, item)
        removed += 1
      } else {
        keep.push(item)
      }
    }
    if (!removed) continue
    await client.patch(doc._id).set({ gallery: keep }).commit()
    console.log(`kept ${doc._id} (${doc.slug}) ${keep.length}, moved ${removed}`)
  }

  for (const [slug, category] of Object.entries(destinations) as [keyof typeof destinations, (typeof destinations)[keyof typeof destinations]][]) {
    const items = category.files.map((file, index) => {
      const assetId = uploads[file].id
      const existing = moved.get(assetId)
      return existing
        ? { ...existing, _key: existing._key || `${slug}${index}`, alt: category.title }
        : galleryItem(assetId, slug, index)
    })
    const hero = items[0]?.asset?._ref
    const doc = {
      _id: `category-${slug}`,
      _type: 'category',
      title: category.title,
      navLabel: category.title,
      slug: { _type: 'slug', current: slug },
      subtitle: category.subtitle,
      pageUrl: `https://myyspacefurniture.com/${slug}`,
      order: category.order,
      showInNav: true,
      heroImage: hero ? { _type: 'image', asset: { _type: 'reference', _ref: hero } } : undefined,
      menuImage: hero ? { _type: 'image', asset: { _type: 'reference', _ref: hero } } : undefined,
      gallery: items,
    }
    await client.createOrReplace(doc)
    console.log(`gallery category-${slug} (${slug}) ${items.length}`)
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
