/**
 * Add photos from public/new to the five live Sanity categories.
 *   npx tsx scripts/assign-new-category-images.ts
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

const CODES = [
  'DSSSSBBSDDBSBBBB',
  'KSBBSSSBBSSBDSBB',
  'SBDDDSBBSBDBBBDB',
  'BSKSBDBSDBBKSKDS',
  'SDSDSBBBSBBBSSDS',
  'DDBBBBBBSBSSKSSS',
  'BBBBBBDKSSKBDSBS',
  'SSSSBBBBDBBBBBSS',
  'SDSSKBBKSSDSBDDS',
  'BSBSBBDBSSBDKKBS',
  'BSBSSDKSBBBSBBSS',
  'SKBSDSBSBBDKSBSS',
  'SDBBSSDBBBBDSOSS',
  'SSBSDBBBBBDDKBSD',
  'SBSDBBBDBDKDBBBD',
  'DOSBSSDDDBBBKBBB',
  'BDBSKBSBBDKSKBDB',
  'BDSBBBBSBKSDBSDK',
  'DDSSBSBSBBSDKSSB',
  'BSSKBDBKBBBBBBSB',
  'DDBBSSDD SKSBBSBB'.replace(' ', ''),
  'DBBBSSSBBBKDBOSO',
  'DDOBSBDBKDBDDBBB',
  'DSKSDBBDDSDBSBBK',
  'BDDSSSDBBBSBBSDS',
  'SKSBSBDBBBSDSDBK',
  'BBSBSSBSDBBBSSSS',
  'KBBBDBBDDDSDSBDS',
  'KKBSBBSDBSSBKBSO',
  'BBSSBBSSSBBSBDDS',
  'BDDSBBBSBBDSSSDB',
  'DSSDBBSSSSSSBDSB',
  'BDSSSSBBDBDSSS',
].join('')

const SLUG = {
  S: 'sofas-sectionals',
  B: 'bedroom-sets',
  D: 'dining-sets',
  K: 'kids-bunk-beds',
  O: 'outdoor',
} as const

const TITLE = {
  'sofas-sectionals': 'Sofas & Sectionals',
  'bedroom-sets': 'Bedroom Sets',
  'dining-sets': 'Dining Sets',
  'kids-bunk-beds': 'Kids & Bunk Beds',
  outdoor: 'Outdoor',
} as const

/** Name looked like a duplicate, but each file is its own photo. */
const EXTRA: { slug: keyof typeof TITLE; file: string }[] = [
  { slug: 'dining-sets', file: 'image0 (1).png' },
  { slug: 'sofas-sectionals', file: 'image6 (1).png' },
  { slug: 'sofas-sectionals', file: 'image7 (1).png' },
  { slug: 'sofas-sectionals', file: 'image10 (1).png' },
  { slug: 'sofas-sectionals', file: '87C896DD-6E28-443E-B337-D423F104BC28 (1).PNG' },
  { slug: 'bedroom-sets', file: '21C4E0A3-C27F-4613-A2D4-FA642C9D3FBE (1) - Copy.PNG' },
  { slug: 'bedroom-sets', file: 'A2734866-5E73-4FA8-A9D4-7CF72671327D (1) - Copy.PNG' },
]

type MapRow = { id: number; file: string }
type GalleryItem = { _key?: string; localSrc?: string; image?: { asset?: { _ref?: string } } }

if (![...CODES].every((code) => code in SLUG)) {
  console.error('Unknown category code')
  process.exit(1)
}

const map = JSON.parse(readFileSync(resolve('tmp-sheets/map.json'), 'utf8').replace(/^\uFEFF/, '')) as MapRow[]
if (map.length !== CODES.length) {
  console.error(`Map has ${map.length} photos, codes have ${CODES.length}`)
  process.exit(1)
}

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

function localSrc(file: string) {
  return `/new/${encodeURIComponent(file)}`
}

async function main() {
  const grouped = new Map<string, { _type: 'image'; _key: string; localSrc: string; alt: string }[]>()
  for (const [index, code] of [...CODES].entries()) {
    const slug = SLUG[code as keyof typeof SLUG]
    const row = map.find((item) => item.id === index)
    if (!row) throw new Error(`Missing map row ${index}`)
    const list = grouped.get(slug) || []
    list.push({
      _type: 'image',
      _key: `newimg${index}`,
      localSrc: localSrc(row.file),
      alt: TITLE[slug],
    })
    grouped.set(slug, list)
  }

  EXTRA.forEach((extra, index) => {
    const list = grouped.get(extra.slug) || []
    list.push({
      _type: 'image',
      _key: `newextra${index}`,
      localSrc: localSrc(extra.file),
      alt: TITLE[extra.slug],
    })
    grouped.set(extra.slug, list)
  })

  for (const [slug, count] of [...grouped.entries()].map(([slug, items]) => [slug, items.length] as const)) {
    console.log(`${slug}: ${count}`)
  }

  const docs = await client.fetch<{ _id: string; slug: string; gallery?: GalleryItem[] }[]>(
    `*[_type == "category" && slug.current in $slugs]{_id, "slug": slug.current, gallery}`,
    { slugs: Object.values(TITLE).map((_, i) => Object.keys(TITLE)[i]) },
    { perspective: 'raw' }
  )

  const slugs = Object.keys(TITLE)
  for (const slug of slugs) {
    const matches = docs.filter((doc) => doc.slug === slug)
    if (!matches.length) throw new Error(`No Sanity category for ${slug}`)
    const additions = grouped.get(slug) || []
    for (const doc of matches) {
      const existing = doc.gallery || []
      const seen = new Set(existing.map((item) => item.localSrc).filter(Boolean))
      const fresh = additions.filter((item) => !seen.has(item.localSrc))
      if (!fresh.length) {
        console.log(`skip ${doc._id} (${slug}), already attached`)
        continue
      }
      await client.patch(doc._id).set({ gallery: [...existing, ...fresh] }).commit()
      console.log(`updated ${doc._id} (${slug}) +${fresh.length}`)
    }
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
