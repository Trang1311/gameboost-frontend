# GameBoost Manager — Frontend (Next.js 14)

Dashboard quản lý bài đăng GameBoost với giao diện tối, tích hợp với NestJS backend.

## Cài đặt

```bash
npm install

cp .env.local.example .env.local
# Sửa NEXT_PUBLIC_API_URL nếu cần (mặc định: http://localhost:3000)

npm run dev
```

Mở **http://localhost:3001** (hoặc port khác nếu 3000 đang dùng bởi NestJS)

## Cấu trúc

```
src/
├── app/
│   ├── page.tsx                  ← Dashboard tổng quan
│   ├── account-offers/page.tsx   ← Quản lý account offers
│   ├── currency-offers/page.tsx  ← Quản lý currency offers
│   └── games/page.tsx            ← Danh sách game + copy ID/slug
├── components/
│   ├── layout/Sidebar.tsx        ← Sidebar navigation
│   └── ui/index.tsx              ← Shared UI components
├── lib/api.ts                    ← Axios client gọi NestJS
└── types/index.ts                ← TypeScript types
```

## Tính năng

- **Dashboard**: Stats tổng quan, bài đăng gần đây, quick actions
- **Account Offers**: List, tạo mới, publish/ẩn, nhân bản, xóa, lọc theo status
- **Currency Offers**: List, tạo mới, publish/ẩn/archive/restore
- **Games**: Tìm kiếm, copy Game ID và slug nhanh (dùng khi tạo offer)

## Chạy cùng NestJS backend

```bash
# Terminal 1 — NestJS
cd gameboost-nestjs && npm run start:dev   # port 3000

# Terminal 2 — Next.js
cd gameboost-frontend && npm run dev       # port 3001 (tự động)
```

next.config.js đã cấu hình proxy `/api/*` → `localhost:3000/api/*` nên không cần CORS.
