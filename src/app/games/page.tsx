'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { gamesApi } from '@/lib/api';
import { PageHeader, Card, Spinner, EmptyState, Button } from '@/components/ui';
import { Gamepad2, Search, Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Game } from '@/types';

export default function GamesPage() {
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['games', search],
    queryFn: () => gamesApi.list({ search: search || undefined, per_page: 100 }),
    staleTime: 60_000,
  });

  const games: Game[] = data?.data || [];
  const filtered = search
    ? games.filter((g) => g.name.toLowerCase().includes(search.toLowerCase()))
    : games;

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`Đã copy ${label}!`);
  };

  return (
    <div className="p-8">
      <PageHeader
        title="Games"
        subtitle={`${filtered.length} game hỗ trợ trên GameBoost`}
      />

      {/* Search */}
      <div className="relative mb-6 max-w-md">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
        <input
          type="text"
          placeholder="Tìm game..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg outline-none"
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            color: 'var(--text)',
            fontFamily: 'var(--font-body)',
          }}
        />
      </div>

      {isLoading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState icon={<Gamepad2 size={40} />} title="Không tìm thấy game" />
        </Card>
      ) : (
        <div className="grid grid-cols-3 gap-3 stagger-children">
          {filtered.map((game) => (
            <div
              key={game.id}
              className="group flex items-center justify-between p-4 rounded-xl transition-all duration-150 cursor-default"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-hover)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)';
              }}
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate" style={{ color: 'var(--text)', fontFamily: 'var(--font-display)' }}>
                  {game.name}
                </div>
                <div className="text-xs mt-0.5 font-mono truncate" style={{ color: 'var(--muted)' }}>
                  slug: {game.slug}
                </div>
              </div>
              <div className="flex items-center gap-2 ml-3 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                <button
                  onClick={() => copy(String(game.id), 'Game ID')}
                  className="text-xs font-mono px-2 py-1 rounded transition-colors"
                  style={{ background: 'var(--surface-2)', color: 'var(--accent)' }}
                  title="Copy ID"
                >
                  ID:{game.id}
                </button>
                <button
                  onClick={() => copy(game.slug, 'slug')}
                  className="p-1.5 rounded transition-colors"
                  style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}
                  title="Copy slug"
                >
                  <Copy size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
