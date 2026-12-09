export type CartDiscountCode = {code: string; applicable: boolean};

export type CodeStatus =
  | 'pending'
  | 'applied'
  | 'not-applicable'
  | 'confirmed-at-checkout';

export type StatusContext = {
  pendingCodes: ReadonlySet<string>;
  /** Does Shopify know who the buyer is in this cart (signed in)? */
  buyerIdentified: boolean;
  /** Codes with customer-segment eligibility, e.g. ['CLUB10'] */
  membersOnlyCodes: readonly string[];
};

const norm = (c: string) => c.trim().toUpperCase();

export function getCodeStatus(
  discount: CartDiscountCode,
  ctx: StatusContext,
): CodeStatus {
  const code = norm(discount.code);
  // Pending comes first: a new code reads applicable:false until Shopify answers.
  if (ctx.pendingCodes.has(code)) return 'pending';
  if (!discount.applicable) return 'not-applicable';
  if (!ctx.buyerIdentified && ctx.membersOnlyCodes.map(norm).includes(code)) {
    return 'confirmed-at-checkout';
  }
  return 'applied';
}
