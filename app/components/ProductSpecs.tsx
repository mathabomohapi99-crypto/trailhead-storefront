import {specRows, type ProductSpecsInput} from '~/lib/specs';

// The specs table. A product the theme shows no specs for shows none here: no heading, no empty box.
export function ProductSpecs({product}: {product: ProductSpecsInput}) {
  const rows = specRows(product);
  if (rows.length === 0) return null;
  return (
    <section className="product-specs">
      <h2>Specs</h2>
      <dl>
        {rows.map((row) => (
          <div key={row.key} className="product-specs__row">
            <dt>{row.label}</dt>
            <dd>
              {Array.isArray(row.value) ? (
                <ul>
                  {row.value.map((material, index) => (
                    <li key={`${material}-${index}`}>{material}</li>
                  ))}
                </ul>
              ) : (
                row.value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}