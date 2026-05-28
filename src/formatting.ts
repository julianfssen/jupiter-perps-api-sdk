export function rawAmountToDecimalString(value: string | number | bigint, decimals = 6): string {
  const raw = BigInt(value);
  const negative = raw < 0n;
  const absolute = negative ? -raw : raw;
  const scale = 10n ** BigInt(decimals);
  const whole = absolute / scale;
  const fraction = (absolute % scale).toString().padStart(decimals, '0').replace(/0+$/, '');
  const sign = negative ? '-' : '';

  return fraction.length > 0 ? `${sign}${whole}.${fraction}` : `${sign}${whole}`;
}

export function rawUsdToNumber(value: string | number | bigint, decimals = 6): number {
  return Number(rawAmountToDecimalString(value, decimals));
}

export function formatRawUsd(
  value: string | number | bigint,
  options: Intl.NumberFormatOptions & { decimals?: number; locale?: string } = {},
): string {
  const { decimals = 6, locale = 'en-US', ...formatOptions } = options;

  return new Intl.NumberFormat(locale, {
    currency: 'USD',
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
    style: 'currency',
    ...formatOptions,
  }).format(rawUsdToNumber(value, decimals));
}
