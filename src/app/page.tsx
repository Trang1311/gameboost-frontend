'use client';
import { useQuery } from '@tanstack/react-query';
import { accountOffersApi, currencyOffersApi, gamesApi } from '@/lib/api';
import { formatMoney } from '@/lib/format';
import { StatCard, Card } from '@/components/ui';
import { UserSquare2, Coins, Gamepad2, TrendingUp, Clock, CheckCircle2, Eye } from 'lucide-react';
import Link from 'next/link';
import type { AccountOffer, CurrencyOffer } from '@/types';

export default function DashboardPage() {
  const { data: accounts } = useQuery({
    queryKey: ['account-offers'],
    queryFn: () => accountOffersApi.list({ per_page: 100 }),
  });
  const { data: currencies } = useQuery({
    queryKey: ['currency-offers'],
    queryFn: () => currencyOffersApi.list({ per_page: 100 }),
  });
  const { data: games } = useQuery({
    queryKey: ['games'],
    queryFn: () => gamesApi.list(),
  });

  const accs: AccountOffer[] = accounts?.data || [];
  const currs: CurrencyOffer[] = currencies?.data || [];

  const listedAccs = accs.filter((a) => a.status === 'listed').length;
  const totalViews = accs.reduce((s, a) => s + (a.views || 0), 0);
  const listedCurr = currs.filter((c) => c.status === 'listed').length;
  const recentAccs = [...accs].sort((a, b) => b.created_at - a.created_at).slice(0, 5);

  return (
    <div className="p-8 stagger-children">
      {/* Header */}
      <div className="mb-8">
        <h1
          className="text-3xl font-bold"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--text)' }}
        >
          Dashboard
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
          Tổng quan hệ thống đăng bài GameBoost
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Account Offers"
          value={accs.length}
          icon={<UserSquare2 size={18} />}
          color="var(--accent)"
        />
        <StatCard
          label="Đang live"
          value={listedAccs}
          icon={<CheckCircle2 size={18} />}
          color="var(--success)"
        />
        <StatCard
          label="Currency Offers"
          value={currs.length}
          icon={<Coins size={18} />}
          color="var(--warning)"
        />
        <StatCard
          label="Tổng lượt xem"
          value={totalViews.toLocaleString()}
          icon={<Eye size={18} />}
          color="var(--text)"
        />
      </div>

      {/* Recent + Quick actions */}
      <div className="grid grid-cols-3 gap-4">
        {/* Recent offers */}
        <div className="col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2
                className="text-sm font-semibold"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--text)' }}
              >
                Bài đăng gần đây
              </h2>
              <Link
                href="/account-offers"
                className="text-xs transition-colors hover:opacity-80"
                style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}
              >
                Xem tất cả →
              </Link>
            </div>
            {recentAccs.length === 0 ? (
              <p className="text-sm py-6 text-center" style={{ color: 'var(--muted)' }}>
                Chưa có bài đăng nào
              </p>
            ) : (
              <div className="space-y-2">
                {recentAccs.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between py-2.5 px-3 rounded-lg"
                    style={{ background: 'var(--surface-2)' }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{
                          background: a.status === 'listed' ? 'var(--success)' : 'var(--muted-2)',
                          boxShadow: a.status === 'listed' ? '0 0 6px var(--success)' : undefined,
                        }}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>
                          {a.title}
                        </p>
                        <p className="text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                          {a.game?.name} · {formatMoney(a.price_usd)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs flex-shrink-0" style={{ color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                      <Eye size={11} />
                      {a.views}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="space-y-3">
          <Card>
            <h2 className="text-sm font-semibold mb-3" style={{ fontFamily: 'var(--font-display)', color: 'var(--text)' }}>
              Thao tác nhanh
            </h2>
            <div className="space-y-2">
              {[
                { href: '/account-offers?action=create', icon: UserSquare2, label: 'Đăng Account mới', color: 'var(--accent)' },
                { href: '/currency-offers?action=create', icon: Coins, label: 'Đăng Currency mới', color: 'var(--warning)' },
                { href: '/games', icon: Gamepad2, label: 'Xem danh sách game', color: 'var(--success)' },
              ].map(({ href, icon: Icon, label, color }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all hover:opacity-80"
                  style={{ background: 'var(--surface-2)', color: 'var(--text)' }}
                >
                  <Icon size={15} style={{ color, flexShrink: 0 }} />
                  {label}
                </Link>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="text-sm font-semibold mb-3" style={{ fontFamily: 'var(--font-display)', color: 'var(--text)' }}>
              Tổng quan
            </h2>
            <div className="space-y-2 text-xs" style={{ fontFamily: 'var(--font-mono)', color: 'var(--muted)' }}>
              {[
                { label: 'Account listed', val: listedAccs, total: accs.length },
                { label: 'Currency listed', val: listedCurr, total: currs.length },
                { label: 'Games hỗ trợ', val: games?.data?.length || 0, total: null },
              ].map(({ label, val, total }) => (
                <div key={label} className="flex items-center justify-between">
                  <span>{label}</span>
                  <span style={{ color: 'var(--text)' }}>
                    {val}{total !== null ? `/${total}` : ''}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
