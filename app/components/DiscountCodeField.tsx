import {CartForm} from '@shopify/hydrogen';
import {useState} from 'react';
import {getCodeStatus, type CodeStatus} from '~/lib/discount-status';

// Codes whose eligibility is a customer segment (set on the discount in Shopify).
const MEMBERS_ONLY = ['CLUB10'];

const LABELS: Record<CodeStatus, string> = {
  pending: 'Checking…',
  applied: 'Applied',
  'not-applicable': "This code doesn't apply to your cart",
  'confirmed-at-checkout': "Members' code: confirmed at checkout",
};

type Code = {code: string; applicable: boolean};

export function DiscountCodeField({cart}: {cart: any}) {
  const codes: Code[] = cart?.discountCodes ?? [];
  const buyerIdentified = Boolean(cart?.buyerIdentity?.customer?.id);
  const [typed, setTyped] = useState('');

  return (
    <div className="discount-codes">
      <CartForm
        route="/cart"
        action={CartForm.ACTIONS.DiscountCodesUpdate}
        inputs={{
          discountCodes: [
            ...codes.map((c) => c.code),
            ...(typed.trim() ? [typed.trim()] : []),
          ],
        }}
      >
        {(fetcher: any) => {
          const submitting = fetcher.state !== 'idle';
          return (
            <div>
              <input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder="Discount code"
                aria-label="Discount code"
              />
              <button type="submit" disabled={submitting || !typed.trim()}>
                Apply
              </button>
              {submitting && typed.trim() ? <p>{typed.trim()}: Checking…</p> : null}
            </div>
          );
        }}
      </CartForm>

      {codes.map((c) => {
        const status = getCodeStatus(c, {
          pendingCodes: new Set<string>(),
          buyerIdentified,
          membersOnlyCodes: MEMBERS_ONLY,
        });
        const remaining = codes.filter((x) => x.code !== c.code).map((x) => x.code);
        return (
          <CartForm
            key={c.code}
            route="/cart"
            action={CartForm.ACTIONS.DiscountCodesUpdate}
            inputs={{discountCodes: remaining}}
          >
            {(fetcher: any) => (
              <div>
                <span>
                  {c.code}:{' '}
                  {fetcher.state !== 'idle' ? 'Checking…' : LABELS[status]}
                </span>
                <button type="submit" aria-label={`Remove ${c.code}`}>
                  Remove
                </button>
              </div>
            )}
          </CartForm>
        );
      })}
    </div>
  );
}
