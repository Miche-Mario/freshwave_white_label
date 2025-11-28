// /lib/format.ts
/**
 * Utility functions for formatting prices and currency
 */

let cachedSettings: {
  currencySymbol: string;
  currencyName: string;
  companyName: string;
  defaultPhoneCountryCode: string;
  defaultPhoneCountryFlag: string;
} | null = null;

let settingsPromise: Promise<any> | null = null;

/**
 * Fetches settings from the API and caches them
 */
async function fetchSettings(): Promise<{
  currencySymbol: string;
  currencyName: string;
  companyName: string;
  defaultPhoneCountryCode: string;
  defaultPhoneCountryFlag: string;
}> {
  if (cachedSettings) {
    return cachedSettings;
  }

  if (settingsPromise) {
    return settingsPromise;
  }

  settingsPromise = fetch("/api/settings")
    .then(res => res.json())
    .then(data => {
      cachedSettings = {
        currencySymbol: data.currencySymbol || "₽",
        currencyName: data.currencyName || "Rouble",
        companyName: data.companyName || "FreshWave",
        defaultPhoneCountryCode: data.defaultPhoneCountryCode || "+33",
        defaultPhoneCountryFlag: data.defaultPhoneCountryFlag || "🇫🇷"
      };
      return cachedSettings!;
    })
    .catch(() => {
      // Fallback to defaults if API fails
      return {
        currencySymbol: "₽",
        currencyName: "Rouble",
        companyName: "FreshWave",
        defaultPhoneCountryCode: "+33",
        defaultPhoneCountryFlag: "🇫🇷"
      };
    })
    .finally(() => {
      settingsPromise = null;
    });

  return settingsPromise;
}

/**
 * Formats a price with the configured currency symbol
 * @param price - The price to format
 * @param options - Formatting options
 * @returns Formatted price string (e.g., "130 ₽")
 */
export async function formatPrice(
  price: number, 
  options?: { 
    showSymbol?: boolean;
    symbolPosition?: "before" | "after";
  }
): Promise<string> {
  const settings = await fetchSettings();
  const symbol = settings.currencySymbol || "₽";
  const formattedPrice = price.toString();
  
  const showSymbol = options?.showSymbol !== false;
  const position = options?.symbolPosition || "after";
  
  if (!showSymbol) {
    return formattedPrice;
  }
  
  if (position === "before") {
    return `${symbol} ${formattedPrice}`;
  }
  
  return `${formattedPrice} ${symbol}`;
}

/**
 * Synchronous version that uses cached settings or defaults
 * Use this in client components where async is not ideal
 * @param price - The price to format
 * @param currencySymbol - Optional currency symbol override
 * @returns Formatted price string
 */
export function formatPriceSync(
  price: number,
  currencySymbol?: string
): string {
  const symbol = currencySymbol || cachedSettings?.currencySymbol || "₽";
  return `${price} ${symbol}`;
}

/**
 * Gets the currency symbol (synchronous, uses cache or default)
 */
export function getCurrencySymbol(): string {
  return cachedSettings?.currencySymbol || "₽";
}

/**
 * Gets the currency name (synchronous, uses cache or default)
 */
export function getCurrencyName(): string {
  return cachedSettings?.currencyName || "Rouble";
}

/**
 * Gets the company name (synchronous, uses cache or default)
 */
export function getCompanyName(): string {
  return cachedSettings?.companyName || "FreshWave";
}

/**
 * Gets the default phone country code (synchronous, uses cache or default)
 */
export function getDefaultPhoneCountryCode(): string {
  return cachedSettings?.defaultPhoneCountryCode || "+33";
}

/**
 * Gets the default phone country flag (synchronous, uses cache or default)
 */
export function getDefaultPhoneCountryFlag(): string {
  return cachedSettings?.defaultPhoneCountryFlag || "🇫🇷";
}

/**
 * Invalidates the settings cache (useful after admin updates)
 */
export function invalidateSettingsCache(): void {
  cachedSettings = null;
  settingsPromise = null;
}

/**
 * Server-side function to format price (for API routes, emails, etc.)
 * @param price - The price to format
 * @param currencySymbol - Currency symbol to use
 * @returns Formatted price string
 */
export function formatPriceServer(
  price: number,
  currencySymbol: string = "₽"
): string {
  return `${price} ${currencySymbol}`;
}

