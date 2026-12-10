import {
  SECTIONAL_ASSET_FILES,
  SOFA_ASSET_FILES,
  sofaSectionalAssetName,
} from '@/lib/sofaSectionalAssets'

/** Customer-facing collections shown in the nav, homepage, and footer. */
export const MAIN_CATEGORIES = [
  {
    title: 'Sofas',
    slug: 'sofas',
    href: '/sofas',
    navGroup: 'Sofas & Sectionals',
    image: 'https://cdn.sanity.io/images/p3lp3hwm/production/7ba0ab7af206026ea3b67ff56c03f09accb05290-1800x728.jpg',
    subtitle: 'Sofas and loveseats for living rooms that gather.',
    order: 1,
  },
  {
    title: 'Sectionals',
    slug: 'sectionals',
    href: '/sectionals',
    navGroup: 'Sofas & Sectionals',
    image: 'https://cdn.sanity.io/images/p3lp3hwm/production/d21af07d771cd3904f9edb0012f6fa2c2b9a84c1-1811x868.png',
    subtitle: 'Leather and fabric sectionals for lived-in living rooms.',
    order: 1,
  },
  {
    title: 'Bedroom Sets',
    slug: 'bedroom-sets',
    href: '/bedroom-sets',
    image: 'https://cdn.sanity.io/images/p3lp3hwm/production/f8908d950d97a5e5d5382daa0e4bd1c2acc64494-1086x1448.png',
    subtitle: 'Complete bedroom suites — statement headboards, nightstands, and soft light.',
    order: 2,
  },
  {
    title: 'Dining Sets',
    slug: 'dining-sets',
    href: '/dining-sets',
    image: 'https://cdn.sanity.io/images/p3lp3hwm/production/72365f92a8f6d66de45a8f95808071fb0a361cc8-1312x1199.png',
    subtitle: 'Dining sets for everyday meals and evening company.',
    order: 3,
  },
  {
    title: 'Kids & Bunk Beds',
    slug: 'kids-bunk-beds',
    href: '/kids-bunk-beds',
    image: 'https://cdn.sanity.io/images/p3lp3hwm/production/fe478ae1da5d4b70ceffcd1a94476f0f9795abac-1269x1240.png',
    subtitle: 'Kids beds, bunks, and lofts for shared rooms.',
    order: 4,
  },
  {
    title: 'Outdoor',
    slug: 'outdoor',
    href: '/outdoor',
    image: 'https://cdn.sanity.io/images/p3lp3hwm/production/668cfe7e5a6a1f04e1786b65f2df27788ebcbb92-1567x1004.png',
    subtitle: 'Outdoor seating for patios and poolsides — see the collection in our Roseville showroom.',
    order: 5,
  },
  {
    title: 'Vanities',
    slug: 'vanities',
    href: '/vanities',
    image: 'https://cdn.sanity.io/images/p3lp3hwm/production/72b6fe49f2489eb977e2cb0a108f988757181be7-1128x1394.png',
    subtitle: 'Lighted vanity desks and makeup stations.',
    order: 6,
  },
  {
    title: 'Recliners',
    slug: 'recliners',
    href: '/recliners',
    image: 'https://cdn.sanity.io/images/p3lp3hwm/production/291fe3f548d8421fd6f1d7dc3b813ba82a31c22f-1448x1086.png',
    subtitle: 'Reclining chairs, console loveseats, and massage chairs.',
    order: 7,
  },
  {
    title: 'Box Beds',
    slug: 'box-beds',
    href: '/box-beds',
    image: 'https://cdn.sanity.io/images/p3lp3hwm/production/cafe3d9251b99d9c959cc3fe1042da4a14e9f4f8-1312x1199.png',
    subtitle: 'Storage beds and lift-up box beds.',
    order: 8,
  },
] as const

export type MainCategorySlug = (typeof MAIN_CATEGORIES)[number]['slug']

export type MainCategoryChild = {
  title: string
  href: string
}

/** Older sectional collections folded into Sofas & Sectionals, then dropped. */
export const SOFA_GALLERY_SLUGS = ['leather-sectionals', 'fabric-sectionals'] as const

/** Previous URLs that should resolve to the current category slugs. */
export const CATEGORY_SLUG_REMAP: Record<string, string> = {
  loveseats: 'sofas',
  'dining-tables': 'dining-sets',
  'bunk-beds': 'kids-bunk-beds',
}

/** Split Sofas & Sectionals gallery using the classified CDN asset list. */
export function filterSofaSectionalGallery<T extends { src: string; alt?: string }>(
  images: T[],
  view: 'sofas' | 'sectionals'
): T[] {
  const isSectional = (item: T) => {
    const asset = sofaSectionalAssetName(item.src)
    if (SECTIONAL_ASSET_FILES.has(asset)) return true
    if (SOFA_ASSET_FILES.has(asset)) return false
    return /sectional/i.test(item.alt || '') || /sectional/i.test(item.src || '')
  }

  const isSofa = (item: T) => {
    const asset = sofaSectionalAssetName(item.src)
    if (SOFA_ASSET_FILES.has(asset)) return true
    if (SECTIONAL_ASSET_FILES.has(asset)) return false
    return /sofa|loveseat/i.test(item.alt || '') && !/sectional/i.test(item.alt || '')
  }

  const filtered = view === 'sectionals' ? images.filter(isSectional) : images.filter(isSofa)

  // Prefer a true split; only fall back if the classified set misses everything.
  return filtered.length > 0 ? filtered : images
}
