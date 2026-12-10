/**
 * Create Sofas and Sectionals as their own Sanity categories.
 *   npx tsx scripts/split-sofas-sectionals.ts
 */
import { createClient } from '@sanity/client'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { SECTIONAL_ASSET_FILES, SOFA_ASSET_FILES, sofaSectionalAssetName } from '../src/lib/sofaSectionalAssets'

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
  asset?: { _ref?: string; _type?: string }
  file?: string
}

const SITE = 'https://myyspacefurniture.com'

function galleryItem(item: GalleryItem, slug: string, title: string, index: number): GalleryItem {
  return {
    _type: 'image',
    _key: item._key || `${slug}${index}`,
    alt: title,
    asset: item.asset,
  }
}

async function main() {
  const source = await client.fetch<{ _id: string; gallery?: GalleryItem[] } | null>(
    `*[_type == "category" && slug.current == "sofas-sectionals"][0]{
      _id,
      gallery[]{ _key, _type, alt, asset, "file": asset->url }
    }`,
    {},
    { perspective: 'raw' }
  )

  if (!source?._id) {
    throw new Error('Could not find the Sofas & Sectionals category in Sanity')
  }

  const sofas: GalleryItem[] = []
  const sectionals: GalleryItem[] = []
  const skipped: string[] = []

  for (const item of source.gallery || []) {
    const name = sofaSectionalAssetName(item.file || '')
    if (!item.asset?._ref || !name) {
      skipped.push(item._key || 'missing-asset')
      continue
    }
    if (SOFA_ASSET_FILES.has(name)) sofas.push(item)
    else if (SECTIONAL_ASSET_FILES.has(name)) sectionals.push(item)
    else skipped.push(name)
  }

  if (!sofas.length || !sectionals.length) {
    throw new Error(`Split was empty (sofas ${sofas.length}, sectionals ${sectionals.length})`)
  }

  const destinations = [
    {
      slug: 'sofas',
      title: 'Sofas',
      subtitle: 'Sofas and loveseats for living rooms that gather.',
      order: 1,
      items: sofas,
    },
    {
      slug: 'sectionals',
      title: 'Sectionals',
      subtitle: 'Leather and fabric sectionals for lived-in living rooms.',
      order: 1,
      items: sectionals,
    },
  ] as const

  for (const category of destinations) {
    const gallery = category.items.map((item, index) =>
      galleryItem(item, category.slug, category.title, index)
    )
    const hero = gallery[0]?.asset
    await client.createOrReplace({
      _id: `category-${category.slug}`,
      _type: 'category',
      title: category.title,
      navLabel: category.title,
      slug: { _type: 'slug', current: category.slug },
      subtitle: category.subtitle,
      pageUrl: `${SITE}/${category.slug}`,
      order: category.order,
      showInNav: true,
      heroImage: hero ? { _type: 'image', asset: hero } : undefined,
      menuImage: hero ? { _type: 'image', asset: hero } : undefined,
      gallery,
    })
    console.log(`category-${category.slug} ${gallery.length} photos`)
  }

  await client.patch(source._id).set({ showInNav: false }).commit()
  console.log(`hid ${source._id} from navigation`)
  console.log(`skipped ${skipped.length}`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
