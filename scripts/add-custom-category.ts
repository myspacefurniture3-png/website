/**
 * Create the Custom category in Sanity so its gallery can be managed in Studio.
 *   npx tsx scripts/add-custom-category.ts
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

const DEFAULT_ASSETS = [
  {
    id: 'image-d21af07d771cd3904f9edb0012f6fa2c2b9a84c1-1811x868-png',
    alt: 'Custom sofa and living room seating',
  },
  {
    id: 'image-f8908d950d97a5e5d5382daa0e4bd1c2acc64494-1086x1448-png',
    alt: 'Custom bedroom suite',
  },
  {
    id: 'image-72365f92a8f6d66de45a8f95808071fb0a361cc8-1312x1199-png',
    alt: 'Custom dining set',
  },
  {
    id: 'image-291fe3f548d8421fd6f1d7dc3b813ba82a31c22f-1448x1086-png',
    alt: 'Custom recliner seating',
  },
] as const

async function main() {
  const gallery = DEFAULT_ASSETS.map((item, index) => ({
    _type: 'image',
    _key: `custom${index}`,
    alt: item.alt,
    asset: { _type: 'reference', _ref: item.id },
  }))

  const hero = gallery[0].asset

  await client.createOrReplace({
    _id: 'category-custom',
    _type: 'category',
    title: 'Custom',
    navLabel: 'Custom',
    slug: { _type: 'slug', current: 'custom' },
    subtitle: 'Choose fabric, color, and size — we build furniture that fits your home perfectly.',
    pageUrl: 'https://myyspacefurniture.com/custom',
    order: 0,
    showInNav: true,
    heroImage: { _type: 'image', asset: hero },
    menuImage: { _type: 'image', asset: hero },
    gallery,
  })

  console.log(`category-custom created with ${gallery.length} photos`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
