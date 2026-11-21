/** Customer-facing collections shown in the nav, homepage, and footer. */
export const MAIN_CATEGORIES = [
  {
    title: 'Sofas & Sectionals',
    slug: 'sofas-sectionals',
    href: '/sofas-sectionals',
    image: 'https://cdn.sanity.io/images/p3lp3hwm/production/7afadf6284f0a4d055db159ddc815ffac8c4cd07-240x320.png',
    subtitle: 'Sofas, loveseats, and sectionals for living rooms that gather.',
    order: 1,
  },
  {
    title: 'Bedroom Sets',
    slug: 'bedroom-sets',
    href: '/bedroom-sets',
    image: 'https://cdn.sanity.io/images/p3lp3hwm/production/a00624e743aea317ad13294dad98227c3d5fe806-240x320.png',
    subtitle: 'Complete bedroom suites — statement headboards, nightstands, and soft light.',
    order: 2,
  },
  {
    title: 'Dining Sets',
    slug: 'dining-sets',
    href: '/dining-sets',
    image: 'https://cdn.sanity.io/images/p3lp3hwm/production/46dd4d5f82a038d25a57a996af6645faf7e1ae84-240x320.png',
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
] as const

export type MainCategorySlug = (typeof MAIN_CATEGORIES)[number]['slug']

/** Older sectional collections folded into Sofas & Sectionals, then dropped. */
export const SOFA_GALLERY_SLUGS = ['leather-sectionals', 'fabric-sectionals'] as const

/** Previous URLs that should resolve to the current category slugs. */
export const CATEGORY_SLUG_REMAP: Record<string, string> = {
  loveseats: 'sofas-sectionals',
  'dining-tables': 'dining-sets',
  'bunk-beds': 'kids-bunk-beds',
}
