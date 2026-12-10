'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState, useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { useCategories } from '@/components/CategoriesProvider'
import { SHOWROOM_MAPS_URL } from '@/lib/site'
import { MAIN_CATEGORIES, type MainCategoryChild } from '@/lib/catalog'
import SocialFollowButtons from '@/components/SocialFollowButtons'

const ANNOUNCEMENTS = [
  { label: 'Delivery Across California & Nevada', icon: 'delivery' as const },
  { label: 'Custom Furniture Available', icon: 'custom' as const },
  { label: 'Flexible Financing Options', icon: 'financing' as const },
]

function AnnouncementIcon({ name }: { name: (typeof ANNOUNCEMENTS)[number]['icon'] }) {
  const common = 'w-3.5 h-3.5 shrink-0 text-white'
  if (name === 'delivery') {
    return (
      <svg className={common} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" aria-hidden>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.991c0-.18.016-.357.047-.53a2.25 2.25 0 012.253-1.802H19.5a2.25 2.25 0 012.25 2.25v.991M12.75 7.573V5.25A2.25 2.25 0 0010.5 3h-3A2.25 2.25 0 005.25 5.25v2.323"
        />
      </svg>
    )
  }
  if (name === 'custom') {
    return (
      <svg className={common} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" aria-hidden>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3.75 12.75V18a.75.75 0 00.75.75h.75v-2.25h13.5V18.75h.75a.75.75 0 00.75-.75v-5.25A2.25 2.25 0 0017.25 10.5H6.75a2.25 2.25 0 00-2.25 2.25z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M6 10.5V8.25A2.25 2.25 0 018.25 6h7.5A2.25 2.25 0 0118 8.25V10.5"
        />
      </svg>
    )
  }
  return (
    <svg className={common} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z"
      />
    </svg>
  )
}

type NavItem = {
  href: string
  label: string
  children?: MainCategoryChild[]
}

function categoryNav(): NavItem[] {
  const items: NavItem[] = []
  for (const item of MAIN_CATEGORIES) {
    const group = 'navGroup' in item ? item.navGroup : undefined
    if (group) {
      const href = `nav:${group}`
      const existing = items.find((entry) => entry.href === href)
      const child = { title: item.title, href: item.href }
      if (existing) existing.children = [...(existing.children || []), child]
      else items.push({ href, label: group, children: [child] })
      continue
    }
    items.push({ href: item.href, label: item.title })
  }
  return items
}

const PRIMARY_NAV: NavItem[] = [
  { href: '/', label: 'Home' },
  { href: '/custom', label: 'Custom' },
  ...categoryNav(),
]

const utilityLinks = [
  { href: '/gallery', label: 'Gallery' },
  { href: '/financing', label: 'Financing' },
  { href: '/about', label: 'About Us' },
  { href: '/blog', label: 'Journal' },
  { href: '/faq', label: 'FAQs' },
  { href: '/contact', label: 'Contact' },
]

export default function Header() {
  const pathname = usePathname()
  const categories = useCategories()
  const shopLinks = categories.map((item) => ({
    href: `/${item.slug}`,
    label: item.navLabel || item.title,
  }))
  const childLinks = PRIMARY_NAV.flatMap((item) =>
    (item.children || []).map((child) => ({ href: child.href, label: child.title }))
  )
  const allSearchLinks = [
    ...PRIMARY_NAV.filter((item) => !item.children?.length).map(({ href, label }) => ({ href, label })),
    ...childLinks,
    ...shopLinks.filter((item) => item.href !== '/sofas-sectionals'),
    ...utilityLinks,
  ].filter(
    (item, index, list) =>
      item.href.startsWith('/') && list.findIndex((entry) => entry.href === item.href) === index
  )

  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const [mobileExpanded, setMobileExpanded] = useState<string | null>('nav:Sofas & Sectionals')
  const searchInputRef = useRef<HTMLInputElement>(null)
  const dropdownTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const desktopNavRef = useRef<HTMLElement>(null)

  useEffect(() => {
    document.body.style.overflow = menuOpen || searchOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen, searchOpen])

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus()
    } else {
      setSearchQuery('')
    }
  }, [searchOpen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setSearchOpen(false)
        setOpenDropdown(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null
      if (!target || !desktopNavRef.current?.contains(target)) {
        setOpenDropdown(null)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('touchstart', onPointerDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('touchstart', onPointerDown)
    }
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
    setOpenDropdown(null)
    setMobileExpanded('nav:Sofas & Sectionals')
  }, [pathname])

  useEffect(() => {
    return () => {
      if (dropdownTimeout.current) clearTimeout(dropdownTimeout.current)
    }
  }, [])

  const searchResults = searchQuery.trim()
    ? allSearchLinks.filter((item) =>
        item.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : allSearchLinks.slice(0, 8)

  const isActive = (href: string) => {
    if (!href || href.startsWith('nav:')) return false
    return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
  }

  const isParentActive = (item: NavItem) =>
    (item.children || []).some((child) => isActive(child.href)) ||
    (!item.children?.length && isActive(item.href))

  const openMenu = (href: string) => {
    if (dropdownTimeout.current) clearTimeout(dropdownTimeout.current)
    setOpenDropdown(href)
  }

  const closeMenuSoon = () => {
    if (dropdownTimeout.current) clearTimeout(dropdownTimeout.current)
    dropdownTimeout.current = setTimeout(() => setOpenDropdown(null), 180)
  }

  const toggleDropdown = (href: string) => {
    if (dropdownTimeout.current) clearTimeout(dropdownTimeout.current)
    setOpenDropdown((current) => (current === href ? null : href))
  }

  return (
    <>
      <div className="sticky top-0 z-[60] relative">
      <div className="bg-[#2c241c] text-white">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-2.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 sm:gap-x-8 gap-y-2 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] font-sans font-medium">
            {ANNOUNCEMENTS.map((item) => (
              <span key={item.label} className="inline-flex items-center gap-2 text-white">
                <AnnouncementIcon name={item.icon} />
                <span>{item.label}</span>
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <SocialFollowButtons size="xs" tone="light" />
            <a
              href="tel:+19166611073"
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3.5 text-[11px] font-sans font-medium uppercase tracking-[0.14em] text-[#2c241c] hover:bg-[#f3ebe3] transition-colors"
              aria-label="Call MyySpace Furniture at (916) 661-1073"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" aria-hidden>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
                />
              </svg>
              <span>Call</span>
              <span className="hidden sm:inline normal-case tracking-normal">(916) 661-1073</span>
            </a>
          </div>
        </div>
      </div>

      <header className="relative w-full bg-white/95 backdrop-blur-md border-b border-[#e8e0d8]">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-5 lg:px-6">
          <div className="relative flex items-center justify-between gap-3 h-[72px]">
            <div className="flex items-center gap-3 shrink-0">
              <button
                className="lg:hidden p-1.5 -ml-1"
                onClick={() => {
                  setSearchOpen(false)
                  setMobileExpanded('nav:Sofas & Sectionals')
                  setMenuOpen(true)
                }}
                aria-label="Open menu"
                aria-expanded={menuOpen}
              >
                <div className="flex flex-col gap-[6px]">
                  <span className="block w-5 h-[1.5px] bg-[#2c241c]" />
                  <span className="block w-5 h-[1.5px] bg-[#2c241c]" />
                  <span className="block w-5 h-[1.5px] bg-[#2c241c]" />
                </div>
              </button>

              <Link href="/" className="relative block h-[52px] w-[148px] sm:h-[60px] sm:w-[170px] overflow-hidden">
                <Image
                  src="/logo.png"
                  alt="MyySpace Furniture"
                  fill
                  sizes="170px"
                  className="object-contain scale-[1.65]"
                  priority
                />
              </Link>
            </div>

            <nav
              ref={desktopNavRef}
              className="hidden lg:block min-w-0 flex-1 overflow-visible"
              aria-label="Shop categories"
            >
              <div className="flex min-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 xl:gap-x-3 2xl:gap-x-4">
                {[...PRIMARY_NAV, { href: '/contact', label: 'Contact' }].map((item) => {
                  const hasChildren = Boolean(item.children?.length)
                  const active = isParentActive(item)
                  if (!hasChildren) {
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`text-[10px] xl:text-[11px] 2xl:text-[12px] uppercase tracking-[0.04em] xl:tracking-[0.08em] font-sans font-medium whitespace-nowrap transition-colors duration-300 ${
                          active ? 'text-[#8B6B56]' : 'text-[#2c241c] hover:text-[#8B6B56]'
                        }`}
                      >
                        {item.label}
                      </Link>
                    )
                  }

                  const isOpen = openDropdown === item.href

                  return (
                    <div
                      key={item.href}
                      className="relative"
                      onMouseEnter={() => {
                        if (window.matchMedia('(hover: hover)').matches) openMenu(item.href)
                      }}
                      onMouseLeave={closeMenuSoon}
                    >
                      <button
                        type="button"
                        className={`inline-flex items-center gap-0.5 py-1 text-[10px] xl:text-[11px] 2xl:text-[12px] uppercase tracking-[0.04em] xl:tracking-[0.08em] font-sans font-medium whitespace-nowrap transition-colors duration-300 ${
                          active ? 'text-[#8B6B56]' : 'text-[#2c241c] hover:text-[#8B6B56]'
                        }`}
                        aria-label={`${isOpen ? 'Close' : 'Open'} ${item.label} menu`}
                        aria-expanded={isOpen}
                        aria-haspopup="true"
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          toggleDropdown(item.href)
                        }}
                      >
                        <span>{item.label}</span>
                        <svg
                          className={`w-3 h-3 opacity-70 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                          aria-hidden
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                        </svg>
                      </button>
                      <div
                        className={`absolute left-0 top-full z-[80] min-w-[200px] pt-3 transition-all duration-150 ${
                          isOpen
                            ? 'visible opacity-100 translate-y-0'
                            : 'invisible opacity-0 -translate-y-1 pointer-events-none'
                        }`}
                      >
                        <div
                          className="border border-[#e8e0d8] bg-white py-2 shadow-lg"
                          onMouseEnter={() => openMenu(item.href)}
                        >
                          {(item.children || []).map((child) => (
                            <Link
                              key={child.href}
                              href={child.href}
                              className={`block px-4 py-2.5 text-[11px] uppercase tracking-[0.12em] font-sans font-medium whitespace-nowrap transition-colors ${
                                isActive(child.href)
                                  ? 'text-[#8B6B56] bg-[#F8F5F2]'
                                  : 'text-[#2c241c] hover:text-[#8B6B56] hover:bg-[#F8F5F2]'
                              }`}
                            >
                              {child.title}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </nav>

            <div className="flex items-center justify-end gap-1 sm:gap-2 shrink-0">
              <button
                onClick={() => {
                  setMenuOpen(false)
                  setSearchOpen(true)
                }}
                className="p-2.5 text-[#2c241c] hover:text-[#8B6B56] transition-colors"
                aria-label="Search"
                aria-expanded={searchOpen}
              >
                <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="7" />
                  <path strokeLinecap="round" d="M20 20l-3-3" />
                </svg>
              </button>
              <a
                href="tel:+19166611073"
                className="p-2.5 text-[#2c241c] hover:text-[#8B6B56] transition-colors"
                aria-label="Call us"
              >
                <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
                  />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div
          className={`absolute inset-x-0 top-full z-[61] bg-[#F8F5F2] border-b border-[#e8e0d8] transition-all duration-300 ${
            searchOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
          }`}
        >
          <div className="max-w-2xl mx-auto px-6 pt-8 pb-4">
            <div className="flex items-center gap-4 border-b border-[#2c241c]/15 pb-3">
              <svg className="w-5 h-5 text-[#2c241c] flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="1.4" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="M20 20l-3-3" />
              </svg>
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search collections"
                className="w-full bg-transparent text-base tracking-wide text-[#2c241c] placeholder:text-[#2c241c]/45 outline-none"
              />
              <button
                onClick={() => setSearchOpen(false)}
                className="text-[10px] uppercase tracking-[0.2em] text-[#2c241c]/60 hover:text-[#2c241c]"
              >
                Close
              </button>
            </div>
            <ul className="mt-4 max-h-[min(52vh,420px)] overflow-y-auto overscroll-contain space-y-1 pb-4 [-ms-overflow-style:none] [scrollbar-width:thin]">
              {searchResults.length === 0 ? (
                <li className="text-sm text-[#2c241c]/60 py-2">No matching collections</li>
              ) : (
                searchResults.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setSearchOpen(false)}
                      className="block py-2.5 text-base font-medium tracking-wide text-[#2c241c] hover:text-[#8B6B56] transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      </header>
      </div>

      {searchOpen && (
        <div className="fixed inset-0 z-[55] bg-black/20" onClick={() => setSearchOpen(false)} />
      )}

      <div
        className={`fixed inset-0 z-[100] lg:hidden ${
          menuOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
      >
        <div
          className={`absolute inset-0 bg-black/45 transition-opacity duration-300 ${
            menuOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setMenuOpen(false)}
        />
        <aside
          className={`absolute top-0 left-0 h-full w-[88%] max-w-[400px] bg-[#F8F5F2] flex flex-col shadow-2xl transition-transform duration-300 ease-out ${
            menuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <div className="flex items-center justify-between h-16 px-5 shrink-0 border-b border-[#e8e0d8]">
            <Link href="/" onClick={() => setMenuOpen(false)} className="relative block h-12 w-36 overflow-hidden">
              <Image src="/logo.png" alt="MyySpace Furniture" fill sizes="144px" className="object-contain scale-[1.65]" />
            </Link>
            <button onClick={() => setMenuOpen(false)} className="p-2" aria-label="Close menu">
              <svg className="w-5 h-5 text-[#2c241c]" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-6">
            <nav>
              <ul className="space-y-1">
                {PRIMARY_NAV.map((item) => {
                  const hasChildren = Boolean(item.children?.length)
                  const expanded = mobileExpanded === item.href

                  if (!hasChildren) {
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center justify-between py-3.5 text-[15px] uppercase tracking-[0.14em] font-sans font-medium text-[#2c241c]"
                        >
                          <span>{item.label}</span>
                          <svg className="w-4 h-4 text-[#8B6B56]" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                          </svg>
                        </Link>
                      </li>
                    )
                  }

                  return (
                    <li key={item.href}>
                      <button
                        type="button"
                        className="flex w-full items-center justify-between py-3.5 text-[15px] uppercase tracking-[0.14em] font-sans font-medium text-[#2c241c]"
                        aria-label={`${expanded ? 'Collapse' : 'Expand'} ${item.label}`}
                        aria-expanded={expanded}
                        onClick={() => setMobileExpanded(expanded ? null : item.href)}
                      >
                        <span>{item.label}</span>
                        <svg
                          className={`w-4 h-4 text-[#8B6B56] transition-transform ${expanded ? 'rotate-90' : ''}`}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          viewBox="0 0 24 24"
                          aria-hidden
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                        </svg>
                      </button>
                      <ul
                        className={`mb-2 ml-3 border-l border-[#e8e0d8] pl-4 ${
                          expanded ? 'block' : 'hidden'
                        }`}
                      >
                        {(item.children || []).map((child) => (
                          <li key={child.href}>
                            <Link
                              href={child.href}
                              onClick={() => setMenuOpen(false)}
                              className="block py-2.5 text-[13px] uppercase tracking-[0.14em] text-[#2c241c]"
                            >
                              {child.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </li>
                  )
                })}
              </ul>

              <div className="border-t border-[#e8e0d8] mt-5 pt-5">
                <ul>
                  {utilityLinks.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className="block py-2.5 text-[13px] uppercase tracking-[0.14em] text-[#2c241c]"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <a
                      href={SHOWROOM_MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMenuOpen(false)}
                      className="block py-2.5 text-[13px] uppercase tracking-[0.14em] text-[#2c241c]"
                    >
                      Showroom
                    </a>
                  </li>
                </ul>
              </div>
            </nav>
          </div>
        </aside>
      </div>
    </>
  )
}
