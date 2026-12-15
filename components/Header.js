'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { appName } from '@/lib/config'
import { isCurrentPath } from '@/lib/nav'

const links = [
  { href: '/', label: 'TODO' },
  { href: '/calendar', label: 'カレンダー' },
  { href: '/help', label: '使い方' },
  { href: '/about', label: 'このアプリについて' },
  { href: '/tips', label: 'コツ' },
]

export default function Header() {
  const pathname = usePathname()

  return (
    <header>
      <Link href="/" className="app-name">
        {appName}
      </Link>

      <nav aria-label="メインナビゲーション">
        {links.map((link) => {
          const isCurrent = isCurrentPath(pathname, link.href)

          return (
            <Link
              key={link.href}
              href={link.href}
              className={isCurrent ? 'nav-link active' : 'nav-link'}
              aria-current={isCurrent ? 'page' : undefined}
            >
              {link.label}
            </Link>
          )
        })}
      </nav>
    </header>
  )
}