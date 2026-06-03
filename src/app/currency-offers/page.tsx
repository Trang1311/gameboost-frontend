'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { currencyOffersApi } from '@/lib/api';
import { formatMoney } from '@/lib/format';
import {
  PageHeader, Button, StatusBadge, Spinner, EmptyState, Modal,
  Input, Textarea, Select, Card,
} from '@/components/ui';
import toast from 'react-hot-toast';
import type { CurrencyOffer } from '@/types';
import { Plus, Eye, EyeOff, Archive, RotateCcw, Coins } from 'lucide-react';

function CreateCurrencyForm({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({ game_id: 0, title: '', description: '', price: 0, amount: 0, is_manual: false, delivery_instructions: '', external_id: '' });

  const create = useMutation({
    mutationFn: (data: unknown) => currencyOffersApi.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['currency-offers'] }); toast.success('Tạo thành công!'); onClose(); },
    onError: (e: any) => toast.error(e?.response?.data?.message || 'Có lỗi'),
  });

  const set = (k: string, v: unknown) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); create.mutate(form); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Game ID" required type="number" value={form.game_id || ''} onChange={(e) => set('game_id', +e.target.value)} hint="Lấy từ trang /games" />
        <Input label="Số lượng currency" required type="number" placeholder="1000" value={form.amount || ''} onChange={(e) => set('amount', +e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Tiêu đề" required placeholder="1000 Gold - Nhanh" value={form.title} onChange={(e) => set('title', e.target.value)} />
        <Input label="Giá (USD)" required type="number" step="0.01" placeholder="5.99" value={form.price || ''} onChange={(e) => set('price', +e.target.value)} />
      </div>
      <Textarea label="Mô tả" required rows={3} placeholder="Mô tả chi tiết..." value={form.description} onChange={(e) => set('description', e.target.value)} />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Hướng dẫn giao" placeholder="Gặp tại chợ thành phố..." value={form.delivery_instructions} onChange={(e) => set('delivery_instructions', e.target.value)} />
        <Select label="Giao thủ công?" value={form.is_manual ? '1' : '0'} onChange={(e) => set('is_manual', e.target.value === '1')}>
          <option value="0">Tự động</option>
          <option value="1">Thủ công</option>
        </Select>
      </div>
      <div className="flex gap-3 pt-2">
        <Button type="submit" variant="primary" loading={create.isPending} className="flex-1">Tạo Currency Offer</Button>
        <Button type="button" variant="ghost" onClick={onClose}>Hủy</Button>
      </div>
    </form>
  );
}

export default function CurrencyOffersPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['currency-offers', statusFilter],
    queryFn: () => currencyOffersApi.list({ status: statusFilter || undefined, per_page: 50 }),
  });

  const mutate = (fn: (id: number) => Promise<unknown>, msg: string) =>
    useMutation({
      mutationFn: fn,
      onSuccess: () => { qc.invalidateQueries({ queryKey: ['currency-offers'] }); toast.success(msg); },
      onError: (e: any) => toast.error(e?.response?.data?.message || 'Có lỗi'),
    });

  const listMut = mutate(currencyOffersApi.list_offer, 'Đã publish!');
  const unlistMut = mutate(currencyOffersApi.unlist, 'Đã ẩn!');
  const archiveMut = mutate(currencyOffersApi.archive, 'Đã archive!');
  const restoreMut = mutate(currencyOffersApi.restore, 'Đã restore!');

  const offers: CurrencyOffer[] = data?.data || [];

  return (
    <div className="p-8">
      <PageHeader
        title="Currency Offers"
        subtitle={`${offers.length} offers`}
        action={
          <div className="flex items-center gap-3">
            <select
              className="text-sm px-3 py-2 rounded-lg outline-none"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">Tất cả</option>
              <option value="listed">Listed</option>
              <option value="draft">Draft</option>
              <option value="unlisted">Unlisted</option>
              <option value="archived">Archived</option>
            </select>
            <Button variant="primary" icon={<Plus size={14} />} onClick={() => setShowCreate(true)}>Tạo mới</Button>
          </div>
        }
      />

      {isLoading ? <Spinner /> : offers.length === 0 ? (
        <Card><EmptyState icon={<Coins size={40} />} title="Chưa có currency offer" description="Nhấn Tạo mới để bắt đầu" /></Card>
      ) : (
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
                {['ID', 'Tiêu đề', 'Game', 'Số lượng', 'Giá', 'Trạng thái', 'Thao tác'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {offers.map((offer, i) => (
                <tr key={offer.id} className="transition-colors" style={{ background: i % 2 === 0 ? 'var(--surface)' : 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                  <td className="px-4 py-3 font-mono text-xs" style={{ color: 'var(--muted)' }}>#{offer.id}</td>
                  <td className="px-4 py-3 font-medium max-w-[200px] truncate" style={{ color: 'var(--text)' }}>{offer.title}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: 'var(--muted)' }}>{offer.game?.name || '—'}</td>
                  <td className="px-4 py-3 font-mono text-xs" style={{ color: 'var(--warning)' }}>{offer.amount?.toLocaleString()}</td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold" style={{ color: 'var(--success)' }}>{formatMoney(offer.price_usd)}</td>
                  <td className="px-4 py-3"><StatusBadge status={offer.status || 'draft'} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {offer.status !== 'listed' ? (
                        <Button size="sm" variant="success" icon={<Eye size={12} />} loading={listMut.isPending} onClick={() => listMut.mutate(offer.id)}>Publish</Button>
                      ) : (
                        <Button size="sm" variant="ghost" icon={<EyeOff size={12} />} loading={unlistMut.isPending} onClick={() => unlistMut.mutate(offer.id)}>Ẩn</Button>
                      )}
                      {offer.status !== 'archived' ? (
                        <Button size="sm" variant="ghost" icon={<Archive size={12} />} loading={archiveMut.isPending} onClick={() => archiveMut.mutate(offer.id)} />
                      ) : (
                        <Button size="sm" variant="ghost" icon={<RotateCcw size={12} />} loading={restoreMut.isPending} onClick={() => restoreMut.mutate(offer.id)} />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data?.meta && (
            <div className="flex items-center justify-between px-4 py-3 text-xs" style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)', color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
              <span>{data.meta.from}–{data.meta.to} / {data.meta.total}</span>
              <span>Trang {data.meta.current_page}/{data.meta.last_page}</span>
            </div>
          )}
        </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Tạo Currency Offer mới" size="md">
        <CreateCurrencyForm onClose={() => setShowCreate(false)} />
      </Modal>
    </div>
  );
}
