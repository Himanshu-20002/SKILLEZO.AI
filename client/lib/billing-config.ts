/**
 * Billing & Beta Upgrade Configuration
 *
 * Flip RAZORPAY_CHECKOUT_ENABLED to `true` when Razorpay Live credentials are active.
 * All Razorpay checkout code remains intact in `client/lib/razorpay.ts`,
 * `client/services/billing.service.ts`, and `server/src/modules/billing/`.
 */
export const RAZORPAY_CHECKOUT_ENABLED = false;

export const BETA_WHATSAPP_NUMBER = '+91 6386197981';
export const BETA_WHATSAPP_DIGITS = '916386197981';

export function getBetaUpgradeWhatsAppUrl(planName?: string, userEmail?: string): string {
  const planLabel = planName ? `the ${planName} plan` : 'a SKILLEZO plan upgrade';
  const accountPart = userEmail ? ` (Account: ${userEmail})` : '';
  const text = `Hi SKILLEZO team, I'm a beta user and would like to upgrade to ${planLabel}${accountPart}. Please share payment details.`;
  return `https://wa.me/${BETA_WHATSAPP_DIGITS}?text=${encodeURIComponent(text)}`;
}
