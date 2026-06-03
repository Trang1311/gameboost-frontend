export interface MoneyValue {
  format?: string;
  value?: string | number;
  amount?: string | number;
  currency?: string;
}

export function formatMoney(value: unknown) {
  if (value === null || value === undefined) {
    return '—';
  }

  if (typeof value === 'number') {
    return `$${value}`;
  }

  if (typeof value === 'string') {
    return /^-?\d+(?:\.\d+)?$/.test(value) ? `$${value}` : value;
  }

  if (typeof value === 'object') {
    const money = value as MoneyValue;
    if (typeof money.format === 'string' && money.format.trim().length > 0) {
      return money.format;
    }
    if (money.value != null) {
      const normalized = String(money.value);
      return /^-?\d+(?:\.\d+)?$/.test(normalized) ? `$${normalized}` : normalized;
    }
    if (money.amount != null) {
      const amount = String(money.amount);
      if (money.currency?.toUpperCase() === 'USD') {
        return `$${amount}`;
      }
      return money.currency ? `${amount} ${money.currency}` : amount;
    }
  }

  return String(value);
}
