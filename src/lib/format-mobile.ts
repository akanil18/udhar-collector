/** "9876543210" -> "98765 43210". Anything else is returned unchanged. */
export function formatMobile(mobile: string): string {
  return /^\d{10}$/.test(mobile)
    ? `${mobile.slice(0, 5)} ${mobile.slice(5)}`
    : mobile;
}
