'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  UserSquare2,
  Coins,
  Gamepad2,
  Zap,
  ExternalLink,
} from 'lucide-react';
import clsx from 'clsx';

const nav = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/account-offers', label: 'Account Offers', icon: UserSquare2 },
  { href: '/currency-offers', label: 'Currency Offers', icon: Coins },
  { href: '/games', label: 'Games', icon: Gamepad2 },
];

export function Sidebar() {
  const path = usePathname();

  return (
    <aside
      className="fixed top-0 left-0 h-full w-64 flex flex-col z-30"
      style={{
        background: 'var(--surface)',
        borderRight: '1px solid var(--border)',
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-6 py-5"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: 'var(--accent)', boxShadow: '0 0 16px var(--accent-glow)' }}
        >
          <Zap size={16} color="#fff" fill="#fff" />
        </div>
        <div>
          <div className="font-display font-700 text-sm leading-tight" style={{ color: 'var(--text)' }}>
            GameBoost
          </div>
          <div className="text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
            Manager
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = path === href || (href !== '/' && path.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 font-medium group',
                active
                  ? 'text-white'
                  : 'hover:text-white',
              )}
              style={{
                background: active ? 'var(--accent-dim)' : 'transparent',
                color: active ? 'var(--accent)' : 'var(--muted)',
                border: active ? '1px solid rgba(249,115,22,0.2)' : '1px solid transparent',
              }}
            >
              <Icon
                size={16}
                style={{ color: active ? 'var(--accent)' : 'inherit', flexShrink: 0 }}
              />
              <span style={{ fontFamily: 'var(--font-body)' }}>{label}</span>
              {active && (
                <div
                  className="ml-auto w-1.5 h-1.5 rounded-full"
                  style={{ background: 'var(--accent)', boxShadow: '0 0 6px var(--accent)' }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4" style={{ borderTop: '1px solid var(--border)' }}>
        <a
          href="https://docs.gameboost.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg transition-colors"
          style={{ color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}
        >
          <ExternalLink size={12} />
          API Docs
        </a>
        <div className="text-xs px-3 mt-1" style={{ color: 'var(--muted-2)', fontFamily: 'var(--font-mono)' }}>
          v2 · GameBoost API
        </div>
      </div>
    </aside>
  );
}
