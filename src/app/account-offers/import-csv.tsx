'use client';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { accountOffersApi } from '@/lib/api';
import { Button, Input, Card, Spinner } from '@/components/ui';
import toast from 'react-hot-toast';
import { Upload, AlertCircle } from 'lucide-react';

interface ParsedItem {
  game_name: string;
  external_id: string;
  price: number;
  error?: string;
}

interface ImportCSVProps {
  onClose: () => void;
}

export function ImportCSV({ onClose }: ImportCSVProps) {
  const qc = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [parsedItems, setParsedItems] = useState<ParsedItem[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  const parseCSV = (text: string): ParsedItem[] => {
    const lines = text.split('\n').filter((line) => line.trim());
    return lines.map((line, index) => {
      const parts = line.split(',').map((p) => p.trim());
      if (parts.length !== 3) {
        return {
          game_name: '',
          external_id: '',
          price: 0,
          error: `Dòng ${index + 1}: Sai format (phải có: game_name, external_id, price)`,
        };
      }

      const [gameName, externalId, priceStr] = parts;
      const price = parseFloat(priceStr);

      if (!gameName || !externalId) {
        return {
          game_name: gameName,
          external_id: externalId,
          price: 0,
          error: `Dòng ${index + 1}: Thiếu game_name hoặc external_id`,
        };
      }

      if (Number.isNaN(price) || price <= 0) {
        return {
          game_name: gameName,
          external_id: externalId,
          price: 0,
          error: `Dòng ${index + 1}: Giá không hợp lệ (${priceStr})`,
        };
      }

      return {
        game_name: gameName,
        external_id: externalId,
        price,
      };
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const items = parseCSV(text);
      setParsedItems(items);
      setShowPreview(true);
    };
    reader.readAsText(selectedFile);
  };

  const importMut = useMutation({
    mutationFn: async () => {
      const validItems = parsedItems.filter((item) => !item.error);
      if (validItems.length === 0) {
        throw new Error('Không có item hợp lệ để import');
      }

      const result = await accountOffersApi.bulkUpdatePrice(
        validItems.map((item) => ({
          external_id: item.external_id,
          price: item.price,
        }))
      );

      return result;
    },
    onSuccess: (result: any) => {
      const succeeded = result.succeeded || 0;
      const failed = result.failed || 0;
      toast.success(`✅ Cập nhật thành công: ${succeeded} item${failed > 0 ? ` (${failed} lỗi)` : ''}`);
      qc.invalidateQueries({ queryKey: ['account-offers'] });
      onClose();
    },
    onError: (e: any) => {
      const message = e?.response?.data?.message || e.message || 'Có lỗi khi import';
      toast.error(message);
    },
  });

  const validCount = parsedItems.filter((item) => !item.error).length;
  const errorCount = parsedItems.filter((item) => item.error).length;

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text)' }}>
          Chọn file CSV
        </label>
        <div className="flex gap-2">
          <label className="flex-1">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <div
              className="border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors hover:opacity-80"
              style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
            >
              <Upload size={20} className="mx-auto mb-2" style={{ color: 'var(--muted)' }} />
              <div className="text-sm" style={{ color: 'var(--text)' }}>
                {file ? file.name : 'Nhấp để chọn file CSV'}
              </div>
              <div className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                Format: game_name,external_id,price
              </div>
            </div>
          </label>
        </div>
      </div>

      {showPreview && parsedItems.length > 0 && (
        <Card>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <div>
                <div style={{ color: 'var(--text)' }} className="font-medium">
                  Preview: {parsedItems.length} dòng
                </div>
                <div style={{ color: 'var(--success)' }} className="text-xs">
                  ✅ Hợp lệ: {validCount}
                </div>
                {errorCount > 0 && (
                  <div style={{ color: 'var(--muted)' }} className="text-xs">
                    ⚠️ Lỗi: {errorCount}
                  </div>
                )}
              </div>
            </div>

            <div className="overflow-x-auto max-h-64 overflow-y-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                    <th className="text-left px-3 py-2">Game</th>
                    <th className="text-left px-3 py-2">External ID</th>
                    <th className="text-right px-3 py-2">Giá</th>
                    <th className="text-left px-3 py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedItems.map((item, i) => (
                    <tr
                      key={i}
                      style={{
                        background: i % 2 === 0 ? 'var(--surface)' : 'var(--surface-2)',
                        borderBottom: '1px solid var(--border)',
                      }}
                    >
                      <td className="px-3 py-2" style={{ color: 'var(--text)' }}>
                        {item.game_name}
                      </td>
                      <td className="px-3 py-2 font-mono" style={{ color: 'var(--muted)' }}>
                        {item.external_id}
                      </td>
                      <td className="px-3 py-2 text-right font-mono" style={{ color: item.error ? 'var(--muted)' : 'var(--success)' }}>
                        {item.price > 0 ? `$${item.price.toFixed(2)}` : '—'}
                      </td>
                      <td className="px-3 py-2 text-xs">
                        {item.error ? (
                          <div className="flex items-center gap-1" style={{ color: '#ff6b6b' }}>
                            <AlertCircle size={12} />
                            {item.error}
                          </div>
                        ) : (
                          <span style={{ color: 'var(--success)' }}>✓ OK</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {validCount > 0 && (
              <div className="pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
                <Button
                  onClick={() => importMut.mutate()}
                  loading={importMut.isPending}
                  variant="primary"
                  className="w-full"
                >
                  Import {validCount} item
                </Button>
              </div>
            )}

            {errorCount > 0 && (
              <div
                className="p-3 rounded-lg text-xs"
                style={{ background: 'rgba(255, 107, 107, 0.1)', color: '#ff6b6b' }}
              >
                ⚠️ Có {errorCount} dòng lỗi sẽ bị bỏ qua
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
