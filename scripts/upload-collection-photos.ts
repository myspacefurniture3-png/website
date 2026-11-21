/**
 * Upload public/new photos to Sanity and point the five collections at those files.
 * Safe to run again: finished uploads are skipped.
 *   npx tsx scripts/upload-collection-photos.ts
 */
import { createClient } from '@sanity/client'
import { createReadStream, existsSync, readFileSync, writeFileSync } from 'node:fs'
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

const EXTRA: { slug: keyof typeof TITLE; file: string }[] = [
  { slug: 'dining-sets', file: 'image0 (1).png' },
  { slug: 'sofas-sectionals', file: 'image6 (1).png' },
  { slug: 'sofas-sectionals', file: 'image7 (1).png' },
  { slug: 'sofas-sectionals', file: 'image10 (1).png' },
  { slug: 'sofas-sectionals', file: '87C896DD-6E28-443E-B337-D423F104BC28 (1).PNG' },
  { slug: 'bedroom-sets', file: '21C4E0A3-C27F-4613-A2D4-FA642C9D3FBE (1) - Copy.PNG' },
  { slug: 'bedroom-sets', file: 'A2734866-5E73-4FA8-A9D4-7CF72671327D (1) - Copy.PNG' },
]

const TILES: Record<keyof typeof TITLE, string> = {
  'sofas-sectionals': 'image7.png',
  'bedroom-sets': 'image2.png',
  'dining-sets': 'image0.png',
  'kids-bunk-beds': '0964BD61-29E5-4D42-B48B-EB5327430BEB.PNG',
  outdoor: 'B6994A2C-572D-4C51-8076-89F28B881B3B.PNG',
}

type MapRow = { id: number; file: string }
type SavedAsset = { id: string; url: string; fileName: string }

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
  timeout: 120000,
})

const progressPath = resolve('tmp-sheets/sanity-uploads.json')

function loadProgress() {
  if (!existsSync(progressPath)) return {} as Record<string, SavedAsset>
  return JSON.parse(readFileSync(progressPath, 'utf8').replace(/^\uFEFF/, '')) as Record<string, SavedAsset>
}

function saveProgress(progress: Record<string, SavedAsset>) {
  writeFileSync(progressPath, JSON.stringify(progress))
}

function assetFileName(url: string) {
  const name = new URL(url).pathname.split('/').pop()
  if (!name) throw new Error(`Asset URL has no file name: ${url}`)
  return name
}

const photos: { key: string; slug: keyof typeof TITLE; file: string }[] = []
for (const [index, code] of [...CODES].entries()) {
  const slug = SLUG[code as keyof typeof SLUG]
  const row = map.find((item) => item.id === index)
  if (!row) throw new Error(`Missing map row ${index}`)
  photos.push({ key: `newimg${index}`, slug, file: row.file })
}
EXTRA.forEach((extra, index) => {
  photos.push({ key: `newextra${index}`, slug: extra.slug, file: extra.file })
})

const missing = photos.filter((photo) => !existsSync(resolve('public/new', photo.file)))
if (missing.length) {
  console.error(`Missing ${missing.length} files, first: ${missing[0].file}`)
  process.exit(1)
}

async function uploadOne(file: string) {
  const fullPath = resolve('public/new', file)
  let lastError: unknown
  for (let attempt = 1; attempt <= 8; attempt++) {
    try {
      const asset = await client.assets.upload('image', createReadStream(fullPath), { filename: file })
      if (!asset.url || !asset._id) throw new Error(`Upload returned no asset for ${file}`)
      return { id: asset._id, url: asset.url, fileName: assetFileName(asset.url) }
    } catch (error) {
      lastError = error
      const message = error instanceof Error ? error.message : String(error)
      console.log(`retry ${attempt} ${file}: ${message}`)
      await new Promise((resolveDelay) => setTimeout(resolveDelay, attempt * 5000))
    }
  }
  throw lastError
}

async function main() {
  const progress = loadProgress()
  const pending = photos.filter((photo) => !progress[photo.file]?.id)
  console.log(`photos=${photos.length} already=${photos.length - pending.length} pending=${pending.length}`)

  let cursor = 0
  let done = photos.length - pending.length
  async function worker() {
    while (cursor < pending.length) {
      const photo = pending[cursor]
      cursor += 1
      const saved = await uploadOne(photo.file)
      progress[photo.file] = saved
      saveProgress(progress)
      done += 1
      if (done % 10 === 0 || done === photos.length) console.log(`uploaded ${done}/${photos.length}`)
    }
  }
  await Promise.all([worker(), worker(), worker()])

  const grouped = new Map<string, { _type: 'image'; _key: string; alt: string; asset: { _type: 'reference'; _ref: string } }[]>()
  for (const photo of photos) {
    const saved = progress[photo.file]
    if (!saved?.id) throw new Error(`No uploaded asset for ${photo.file}`)
    const list = grouped.get(photo.slug) || []
    list.push({
      _type: 'image',
      _key: photo.key,
      alt: TITLE[photo.slug],
      asset: { _type: 'reference', _ref: saved.id },
    })
    grouped.set(photo.slug, list)
  }

  const slugs = Object.keys(TITLE)
  const docs = await client.fetch<{ _id: string; slug: string }[]>(
    `*[_type == "category" && slug.current in $slugs]{_id, "slug": slug.current}`,
    { slugs },
    { perspective: 'raw' }
  )

  for (const slug of slugs) {
    const matches = docs.filter((doc) => doc.slug === slug)
    if (!matches.length) throw new Error(`No Sanity category for ${slug}`)
    const gallery = grouped.get(slug) || []
    for (const doc of matches) {
      await client.patch(doc._id).set({ gallery }).commit()
      console.log(`gallery ${doc._id} (${slug}) ${gallery.length}`)
    }
  }

  const fileNames = [...new Set(Object.values(progress).map((item) => item.fileName))].sort()
  const lines = [
    '/** Filenames on cdn.sanity.io for the current collection photos. */',
    'export const NEW_COLLECTION_ASSET_FILES = new Set<string>([',
    ...fileNames.map((name) => `  ${JSON.stringify(name)},`),
    '])',
    '',
  ]
  writeFileSync(resolve('src/lib/newCollectionAssets.ts'), lines.join('\n'))

  console.log('tile urls')
  for (const [slug, file] of Object.entries(TILES)) {
    const saved = progress[file]
    console.log(`${slug} ${saved?.url || 'MISSING'}`)
  }
  console.log('done')
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
