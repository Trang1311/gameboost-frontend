'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { accountOffersApi, gamesApi } from '@/lib/api';
import { formatMoney } from '@/lib/format';
import {
  PageHeader, Button, StatusBadge, Spinner, EmptyState, Modal,
  Input, Textarea, Select, Card,
} from '@/components/ui';
import { ImportCSV } from './import-csv';
import toast from 'react-hot-toast';
import type { AccountOffer, CreateAccountOfferForm, Game } from '@/types';
import {
  Plus, Trash2, Eye, EyeOff, Copy, RefreshCw,
  UserSquare2, ExternalLink, DollarSign, Upload,
} from 'lucide-react';

// ─── Create Form ──────────────────────────────────────────────────────────────
function CreateForm({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState<Partial<CreateAccountOfferForm>>({
    delivery_time: { duration: 1, unit: 'hours' },
    is_manual: false,
    images: [],
  });
  const [credText, setCredText] = useState('');

  const create = useMutation({
    mutationFn: (data: unknown) => accountOffersApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['account-offers'] });
      toast.success('Tạo bài đăng thành công!');
      onClose();
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || 'Có lỗi xảy ra'),
  });

  const set = (k: keyof CreateAccountOfferForm, v: unknown) =>
    setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.game_id || !form.title || !form.description || !form.price) {
      toast.error('Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }
    const credentials = credText
      .split('\n---\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (credentials.length === 0) {
      toast.error('Cần ít nhất 1 credential');
      return;
    }
    create.mutate({ ...form, credentials });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Game ID" required type="number" placeholder="1"
          value={form.game_id || ''} onChange={(e) => set('game_id', +e.target.value)}
          hint="Lấy từ trang /games"
        />
        <Input
          label="Giá (USD)" required type="number" step="0.01" placeholder="9.99"
          value={form.price || ''} onChange={(e) => set('price', +e.target.value)}
        />
      </div>

      <Input
        label="Tiêu đề" required placeholder="Plat 1 LoL - 50 Champs"
        value={form.title || ''} onChange={(e) => set('title', e.target.value)}
      />

      <Textarea
        label="Mô tả" required rows={3} placeholder="Mô tả chi tiết tài khoản..."
        value={form.description || ''} onChange={(e) => set('description', e.target.value)}
      />
      <Input
  label="Link hình ảnh"
  placeholder="https://i.imgur.com/xxx.png"
  value={form.images?.[0] || ''}
  onChange={(e) =>
    set('images', e.target.value ? [e.target.value] : [])
  }></Input>
      <Textarea
        label="Credentials" required rows={4}
        placeholder={'Login: myuser\nPassword: mypass123\n---\nLogin: user2\nPassword: pass456'}
        value={credText} onChange={(e) => setCredText(e.target.value)}
        hint="Phân cách nhiều credential bằng dòng ---"
      />

      <div className="grid grid-cols-3 gap-3">
        <Input
          label="Thời gian giao (số)" type="number" min={1}
          value={form.delivery_time?.duration || 1}
          onChange={(e) => set('delivery_time', { ...form.delivery_time, duration: +e.target.value })}
        />
        <Select
          label="Đơn vị"
          value={form.delivery_time?.unit || 'hours'}
          onChange={(e) => set('delivery_time', { ...form.delivery_time, unit: e.target.value as any })}
        >
          <option value="minutes">Phút</option>
          <option value="hours">Giờ</option>
          <option value="days">Ngày</option>
        </Select>
        <Select
          label="Giao thủ công?"
          value={form.is_manual ? '1' : '0'}
          onChange={(e) => set('is_manual', e.target.value === '1')}
        >
          <option value="0">Tự động</option>
          <option value="1">Thủ công</option>
        </Select>
      </div>

      <Input
        label="Hướng dẫn giao hàng"
        placeholder="Vui lòng đăng nhập bằng thông tin được cung cấp..."
        value={form.delivery_instructions || ''}
        onChange={(e) => set('delivery_instructions', e.target.value)}
      />

      <Input
        label="External ID (tùy chọn)"
        placeholder="my-internal-ref-001"
        value={form.external_id || ''}
        onChange={(e) => set('external_id', e.target.value)}
      />

      <div className="flex gap-3 pt-2">
        <Button type="submit" variant="primary" loading={create.isPending} className="flex-1">
          Tạo bài đăng
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>Hủy</Button>
      </div>
    </form>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AccountOffersPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [gameFilter, setGameFilter] = useState('');
  const [searchTitle, setSearchTitle] = useState('');
  const [page, setPage] = useState(1);
  const [editingPriceId, setEditingPriceId] = useState<number | null>(null);
  const [editingPrice, setEditingPrice] = useState('');
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['account-offers', statusFilter, gameFilter, searchTitle, page],
    queryFn: () => {
      const params: Record<string, unknown> = {
        status: statusFilter || undefined,
        per_page: 50,
        page,
      };
      
      // Construct filter object
      const filters: Record<string, unknown> = {};
      if (searchTitle) filters.search = searchTitle;
      if (gameFilter) filters.game_id = [parseInt(gameFilter)];
      
      if (Object.keys(filters).length > 0) {
        params.filter = filters;
      }
      
      return accountOffersApi.list(params);
    },
  });

  const { data: gamesData } = useQuery({
    queryKey: ['games', 'all'],
    queryFn: () => gamesApi.list({ per_page: 200 }),
    staleTime: 1000 * 60 * 5,
  });

  const games: Game[] = Array.isArray(gamesData) ? gamesData : gamesData?.data || [];

  const updatePriceMut = useMutation({
    mutationFn: ({ id, price }: { id: number; price: number }) =>
      accountOffersApi.update(id, { price }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['account-offers', statusFilter, gameFilter, searchTitle, page] });
      toast.success('Đã lưu giá mới!');
      setEditingPriceId(null);
      setEditingPrice('');
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || 'Có lỗi khi lưu giá'),
  });

  const makeAction = (fn: (id: number) => Promise<unknown>, successMsg: string) =>
    useMutation({
      mutationFn: fn,
      onSuccess: () => { qc.invalidateQueries({ queryKey: ['account-offers', statusFilter, gameFilter, searchTitle, page] }); toast.success(successMsg); },
      onError: (e: any) => toast.error(e?.response?.data?.message || 'Có lỗi'),
    });

  const listMut = makeAction(accountOffersApi.list_offer, 'Đã publish!');
  const unlistMut = makeAction(accountOffersApi.draft, 'Đã ẩn bài!');
  const deleteMut = makeAction(accountOffersApi.remove, 'Đã xóa!');
  const dupMut = makeAction(accountOffersApi.duplicate, 'Đã nhân bản!');

  const offers: AccountOffer[] = data?.data || [];

  return (
    <div className="p-8">
      <PageHeader
        title="Account Offers"
        subtitle={`${offers.length} bài đăng${statusFilter ? ` · ${statusFilter}` : ''}${gameFilter ? ` · game: ${games.find((g) => g.id.toString() === gameFilter)?.name}` : ''}${searchTitle ? ` · tìm: "${searchTitle}"` : ''}${data?.meta ? ` · trang ${data.meta.current_page}/${data.meta.last_page}` : ''}`}
        action={
          <div className="flex items-center gap-2">
            <Input
              label=""
              placeholder="VD: LORD12..."
              value={searchTitle}
              onChange={(e) => { setSearchTitle(e.target.value); setPage(1); }}
              className="w-48"
            />
            <select
              className="text-sm px-3 py-2 rounded-lg outline-none"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }}
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="listed">Listed</option>
              <option value="draft">Draft</option>
              <option value="unlisted">Unlisted</option>
              <option value="archived">Archived</option>
            </select>
            <select
              className="text-sm px-3 py-2 rounded-lg outline-none"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }}
              value={gameFilter}
              onChange={(e) => { setGameFilter(e.target.value); setPage(1); }}
            >
              <option value="">Tất cả game</option>
              {games.map((game: Game) => (
                <option key={game.id} value={game.id.toString()}>
                  {game.name}
                </option>
              ))}
            </select>
            <Button variant="primary" icon={<Plus size={14} />} onClick={() => setShowCreate(true)}>
              Tạo mới
            </Button>
            <Button variant="ghost" icon={<Upload size={14} />} onClick={() => setShowImport(true)}>
              Import CSV
            </Button>
          </div>
        }
      />

      {isLoading ? (
        <Spinner />
      ) : offers.length === 0 ? (
        <Card>
          <EmptyState
            icon={<UserSquare2 size={40} />}
            title="Chưa có bài đăng"
            description="Nhấn Tạo mới để đăng tài khoản đầu tiên"
          />
        </Card>
      ) : (
        <div
          className="rounded-xl overflow-hidden"
          style={{ border: '1px solid var(--border)' }}
        >
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
                {['ID', 'Tiêu đề', 'Game', 'Giá', 'Lượt xem', 'Trạng thái', 'Thao tác'].map((h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-widest"
                    style={{ color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {offers.map((offer, i) => (
                <tr
                  key={offer.id}
                  className="transition-colors group"
                  style={{
                    background: i % 2 === 0 ? 'var(--surface)' : 'var(--surface-2)',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <td className="px-4 py-3 font-mono text-xs" style={{ color: 'var(--muted)' }}>
                    #{offer.id}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium truncate max-w-[200px]" style={{ color: 'var(--text)' }}>
                      {offer.title}
                    </div>
                    {offer.external_id && (
                      <div className="text-xs font-mono" style={{ color: 'var(--muted)' }}>
                        {offer.external_id}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs" style={{ color: 'var(--muted)' }}>
                    {offer.game?.name || '—'}
                  </td>
                  <td className="px-4 py-3">
                    {editingPriceId === offer.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={editingPrice}
                          onChange={(e) => setEditingPrice(e.target.value)}
                          className="w-24 text-sm px-2 py-1 rounded"
                          style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)' }}
                        />
                        <Button
                          size="sm"
                          variant="success"
                          loading={updatePriceMut.isPending}
                          onClick={() => {
                            const parsed = parseFloat(editingPrice);
                            if (Number.isNaN(parsed) || parsed <= 0) {
                              toast.error('Giá không hợp lệ');
                              return;
                            }
                            updatePriceMut.mutate({ id: offer.id, price: parsed });
                          }}
                        >
                          Lưu
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => { setEditingPriceId(null); setEditingPrice(''); }}>
                          Hủy
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold" style={{ color: 'var(--success)' }}>
                          {formatMoney(offer.price_usd)}
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingPriceId(offer.id);
                            setEditingPrice(offer.price_usd || offer.price || '');
                          }}
                        >
                          Sửa
                        </Button>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs font-mono" style={{ color: 'var(--muted)' }}>
                    {offer.views || 0}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={offer.status || 'draft'} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {offer.status !== 'listed' ? (
                        <Button
                          size="sm" variant="success"
                          icon={<Eye size={12} />}
                          loading={listMut.isPending && listMut.variables === offer.id}
                          onClick={() => listMut.mutate(offer.id)}
                        >
                          Publish
                        </Button>
                      ) : (
                        <Button
                          size="sm" variant="ghost"
                          icon={<EyeOff size={12} />}
                          loading={unlistMut.isPending && unlistMut.variables === offer.id}
                          onClick={() => unlistMut.mutate(offer.id)}
                        >
                          Ẩn
                        </Button>
                      )}
                      <Button
                        size="sm" variant="ghost"
                        icon={<Copy size={12} />}
                        loading={dupMut.isPending && dupMut.variables === offer.id}
                        onClick={() => dupMut.mutate(offer.id)}
                      />
                      <Button
                        size="sm" variant="danger"
                        icon={<Trash2 size={12} />}
                        loading={deleteMut.isPending && deleteMut.variables === offer.id}
                        onClick={() => {
                          if (confirm(`Xóa "${offer.title}"?`)) deleteMut.mutate(offer.id);
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex items-center justify-between flex-wrap gap-3 px-4 py-3 text-xs" style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)', color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
            <div>
              {data?.meta ? (
                <span>{data.meta.from}–{data.meta.to} / {data.meta.total} bài</span>
              ) : (
                <span>{offers.length} bài</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                disabled={data?.meta ? data.meta.current_page <= 1 : page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Trang trước
              </Button>
              <span>
                Trang {data?.meta?.current_page || page}/{data?.meta?.last_page || '?'}
              </span>
              <Button
                size="sm"
                variant="ghost"
                disabled={data?.meta ? data.meta.current_page >= data.meta.last_page : false}
                onClick={() => setPage((p) => p + 1)}
              >
                Trang sau
              </Button>
            </div>
          </div>
        </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Tạo Account Offer mới" size="lg">
        <CreateForm onClose={() => setShowCreate(false)} />
      </Modal>

      <Modal open={showImport} onClose={() => setShowImport(false)} title="Import CSV - Update Giá Hàng Loạt" size="lg">
        <ImportCSV onClose={() => setShowImport(false)} />
      </Modal>
    </div>
  );
}
