// Fixed lists used to fill the dropdowns in our forms.
import type { BillingCycle, Currency } from "../../../types/domain";

export const currencies: Currency[] = [
  { value: "GBP", display: "British Pound", symbol: "£" },
  { value: "NGN", display: "Nigerian Naira", symbol: "₦" },
  { value: "USD", display: "US Dollar", symbol: "$" },
  { value: "EUR", display: "Euro", symbol: "€" },
  { value: "JPY", display: "Japanese Yen", symbol: "¥" },
  {
    value: "AUD",
    display: "Australian Dollar",
    symbol: "A$",
  },
  { value: "CAD", display: "Canadian Dollar", symbol: "C$" },
  { value: "CHF", display: "Swiss Franc", symbol: "CHF" },
  { value: "CNY", display: "Chinese Yuan", symbol: "¥" },
  { value: "SEK", display: "Swedish Krona", symbol: "kr" },
  {
    value: "NZD",
    display: "New Zealand Dollar",
    symbol: "NZ$",
  },
  { value: "MXN", display: "Mexican Peso", symbol: "MX$" },
  {
    value: "SGD",
    display: "Singapore Dollar",
    symbol: "S$",
  },
  {
    value: "HKD",
    display: "Hong Kong Dollar",
    symbol: "HK$",
  },
  { value: "NOK", display: "Norwegian Krone", symbol: "kr" },
  { value: "KRW", display: "South Korean Won", symbol: "₩" },
  { value: "INR", display: "Indian Rupee", symbol: "₹" },
  { value: "BRL", display: "Brazilian Real", symbol: "R$" },
  {
    value: "ZAR",
    display: "South African Rand",
    symbol: "R",
  },
  { value: "RUB", display: "Russian Ruble", symbol: "₽" },
  { value: "AED", display: "UAE Dirham", symbol: "د.إ" },
];

export const billingCycles: BillingCycle[] = [
  { value: "weekly", displayName: "Weekly" },
  { value: "biweekly", displayName: "Bi-Weekly (Every 2 Weeks)" },
  { value: "monthly", displayName: "Monthly" },
  { value: "quarterly", displayName: "Quarterly (Every 3 Months)" },
  { value: "semiannual", displayName: "Semi-Annual (Every 6 Months)" },
  { value: "annual", displayName: "Annual (Yearly)" },
  { value: "bimonthly", displayName: "Bi-Monthly (Twice a Month)" },
];

// Finds a currency by its code. If there is no match we use the first one in
// the list (GBP), which is also the default in the database.
export function getUserCurrency(code?: string) {
  const match = currencies.find((currency) => currency.value === code);
  return match || currencies[0];
}
