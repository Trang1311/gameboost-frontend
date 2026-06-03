export interface Game {
  id: number;
  name: string;
  slug: string;
}

export interface DeliveryTime {
  duration: number;
  format: string;
  format_long: string;
  seconds: number;
}

export interface AccountOfferCredentials {
  login: string;
  password: string;
  email_login: string;
  email_password: string;
  email_provider: string;
}

export type OfferStatus = 'draft' | 'listed' | 'unlisted' | 'archived';

export interface AccountOffer {
  id: number;
  external_id?: string;
  game: Game;
  account_order_ids: number[];
  title: string;
  slug: string;
  description: string;
  parameters: Record<string, unknown>;
  dump?: string;
  status?: OfferStatus;
  delivery_time: DeliveryTime;
  is_manual_delivery: boolean;
  credentials: AccountOfferCredentials;
  delivery_instructions?: string;
  price: string;
  price_usd: string;
  views: number;
  image_urls: string[];
  created_at: number;
  updated_at: number;
  listed_at?: number;
}

export interface CurrencyOffer {
  id: number;
  external_id?: string;
  game: Game;
  title: string;
  description: string;
  price: string;
  price_usd: string;
  amount: number;
  status: OfferStatus;
  is_manual_delivery: boolean;
  delivery_instructions?: string;
  delivery_time: DeliveryTime;
  created_at: number;
  updated_at: number;
}

export interface PaginationMeta {
  current_page: number;
  from: number;
  last_page: number;
  per_page: number;
  to: number;
  total: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
  links?: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
}

export interface SingleResponse<T> {
  data: T;
}

// Form DTOs
export interface CreateAccountOfferForm {
  game_id: number;
  title: string;
  description: string;
  price: number;
  credentials: string[];
  image_urls?: string[];
  is_manual?: boolean;
  delivery_instructions?: string;
  delivery_time?: { duration: number; unit: 'minutes' | 'hours' | 'days' };
  images: string[];
  external_id?: string;
  dump?: string;
  private_note?: string;
}

export interface CreateCurrencyOfferForm {
  game_id: number;
  title: string;
  description: string;
  price: number;
  amount: number;
  is_manual?: boolean;
  delivery_instructions?: string;
  external_id?: string;
}
