import axios from 'axios';

const BASE = process.env.NEXT_PUBLIC_API_URL
  ? `${process.env.NEXT_PUBLIC_API_URL}/api`
  : '/api';

export const api = axios.create({
  baseURL: BASE,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Account Offers ──────────────────────────────────────────────────────────
export const accountOffersApi = {
  list: (params?: Record<string, unknown>) =>
    api.get('/account-offers', { params }).then((r) => r.data),

  get: (id: number) =>
    api.get(`/account-offers/${id}`).then((r) => r.data),

  template: (gameSlug: string) =>
    api.get(`/account-offers/template/${gameSlug}`).then((r) => r.data),

  create: (data: unknown) =>
    api.post('/account-offers', data).then((r) => r.data),

  update: (id: number, data: unknown) =>
    api.patch(`/account-offers/${id}`, data).then((r) => r.data),

  remove: (id: number) =>
    api.delete(`/account-offers/${id}`).then((r) => r.data),

  list_offer: (id: number) =>
    api.post(`/account-offers/${id}/list`).then((r) => r.data),

  draft: (id: number) =>
    api.post(`/account-offers/${id}/draft`).then((r) => r.data),

  duplicate: (id: number) =>
    api.post(`/account-offers/${id}/duplicate`).then((r) => r.data),

  bulkUpdatePrice: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api
      .post('/account-offers/bulk-update-price', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
};

// ─── Currency Offers ──────────────────────────────────────────────────────────
export const currencyOffersApi = {
  list: (params?: Record<string, unknown>) =>
    api.get('/currency-offers', { params }).then((r) => r.data),

  get: (id: number) =>
    api.get(`/currency-offers/${id}`).then((r) => r.data),

  create: (data: unknown) =>
    api.post('/currency-offers', data).then((r) => r.data),

  update: (id: number, data: unknown) =>
    api.patch(`/currency-offers/${id}`, data).then((r) => r.data),

  list_offer: (id: number) =>
    api.patch(`/currency-offers/${id}/list`).then((r) => r.data),

  draft: (id: number) =>
    api.patch(`/currency-offers/${id}/draft`).then((r) => r.data),

  unlist: (id: number) =>
    api.patch(`/currency-offers/${id}/unlist`).then((r) => r.data),

  archive: (id: number) =>
    api.patch(`/currency-offers/${id}/archive`).then((r) => r.data),

  restore: (id: number) =>
    api.patch(`/currency-offers/${id}/restore`).then((r) => r.data),
};

// ─── Games ────────────────────────────────────────────────────────────────────
export const gamesApi = {
  list: (params?: Record<string, unknown>) =>
    api.get('/games', { params }).then((r) => r.data),

  get: (slug: string) =>
    api.get(`/games/${slug}`).then((r) => r.data),
};
