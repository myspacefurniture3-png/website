/**
 * Leave only public/new photos on the five live Sanity categories.
 *   npx tsx scripts/keep-new-gallery-images.ts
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

const SLUGS = ['sofas-sectionals', 'bedroom-sets', 'dining-sets', 'kids-bunk-beds', 'outdoor']

type GalleryItem = { _key?: string; _type?: string; localSrc?: string }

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

async function main() {
  console.log('fetching new photos')
  const docs = await client.fetch<{ _id: string; slug: string; before: number; gallery?: GalleryItem[] }[]>(
    `*[_type == "category" && slug.current in $slugs]{
      _id,
      "slug": slug.current,
      "before": count(gallery),
      "gallery": gallery[localSrc match "/new/*"]
    }`,
    { slugs: SLUGS },
    { perspective: 'raw' }
  )
  console.log(`documents ${docs.length}`)

  let keptTotal = 0
  for (const doc of docs) {
    const kept = (doc.gallery || []).filter((item) => item.localSrc?.startsWith('/new/'))
    keptTotal += kept.length
    if (kept.length === doc.before) {
      console.log(`skip ${doc._id} (${doc.slug}) ${kept.length}`)
      continue
    }
    await client.patch(doc._id).set({ gallery: kept }).commit()
    console.log(`${doc._id} (${doc.slug}) ${doc.before} -> ${kept.length}`)
  }
  console.log(`kept ${keptTotal}`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
