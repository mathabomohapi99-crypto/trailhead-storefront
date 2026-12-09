// Reads the three spec metafields the way the 13.3 Liquid theme does (snippets/product-specs.liquid):
// same rows, same order, same labels, same units, and a spec with no value is simply not there.
// No React and no Shopify in this file, so it is unit tested.
export const SPEC_LABELS = {
  weight: 'Weight',
  rating: 'Waterproof rating',
  materials: 'Materials',
} as const;

export interface MetafieldValue {
  value?: string | null;
}

export interface ProductSpecsInput {
  title?: string | null;
  specWeight?: MetafieldValue | null;
  specRating?: MetafieldValue | null;
  specMaterials?: MetafieldValue | null;
}

export interface SpecRow {
  key: 'weight' | 'rating' | 'materials';
  label: string;
  value: string | string[];
}

// The unit the merchant chose is the unit shown: nothing is converted (the theme prints value and unit as stored)
const SHORT_UNITS: Record<string, string> = {
  grams: 'g', gram: 'g', g: 'g',
  kilograms: 'kg', kilogram: 'kg', kg: 'kg',
  ounces: 'oz', ounce: 'oz', oz: 'oz',
  pounds: 'lb', pound: 'lb', lb: 'lb', lbs: 'lb',
};

// A weight metafield is JSON in a string: {"value":1.6,"unit":"KILOGRAMS"} -> "1.6 kg". Anything else -> null.
export function formatWeight(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const {value, unit} = parsed as {value?: unknown; unit?: unknown};
    const short = typeof unit === 'string' ? SHORT_UNITS[unit.trim().toLowerCase()] : undefined;
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || !short) return null;
    return `${value} ${short}`;
  } catch {
    return null;
  }
}

export function readRating(raw: string | null | undefined): string | null {
  const text = (raw ?? '').trim();
  return text === '' ? null : text;
}

// A list metafield is a JSON array of strings; blank entries are dropped, like a blank value is hidden
export function readMaterials(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((m): m is string => typeof m === 'string')
      .map((m) => m.trim())
      .filter((m) => m !== '');
  } catch {
    return [];
  }
}

// Rows in the theme's order. A spec with no usable value gives no row; a product with none gives [].
export function specRows(product: ProductSpecsInput | null | undefined): SpecRow[] {
  const rows: SpecRow[] = [];
  const weight = formatWeight(product?.specWeight?.value);
  if (weight) rows.push({key: 'weight', label: SPEC_LABELS.weight, value: weight});
  const rating = readRating(product?.specRating?.value);
  if (rating) rows.push({key: 'rating', label: SPEC_LABELS.rating, value: rating});
  const materials = readMaterials(product?.specMaterials?.value);
  if (materials.length > 0) rows.push({key: 'materials', label: SPEC_LABELS.materials, value: materials});
  return rows;
}

export interface SeoInput {
  title?: string | null;
  description?: string | null;
  seo?: {title?: string | null; description?: string | null} | null;
}

const MAX_DESCRIPTION = 155;

// The product's SEO fields, falling back to its title and description
export function productSeo(product: SeoInput | null | undefined): {title: string; description: string} {
  const clean = (v?: string | null) => (v ?? '').trim();
  const title = clean(product?.seo?.title) || clean(product?.title);
  let description = clean(product?.seo?.description) || clean(product?.description);
  if (description.length > MAX_DESCRIPTION) {
    description = description.slice(0, MAX_DESCRIPTION - 1).trimEnd() + '\u2026';
  }
  return {title, description};
}