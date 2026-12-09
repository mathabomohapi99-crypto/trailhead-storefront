import {describe, expect, it} from 'vitest';
import {formatWeight, productSeo, readMaterials, readRating, specRows} from './specs';

describe('formatWeight', () => {
  it('reads a weight the way a shopper reads it', () => {
    expect(formatWeight('{"value":1.6,"unit":"KILOGRAMS"}')).toBe('1.6 kg');
    expect(formatWeight('{"value":420,"unit":"grams"}')).toBe('420 g');
    expect(formatWeight('{"value":12,"unit":"ounces"}')).toBe('12 oz');
    expect(formatWeight('{"value":2,"unit":"POUNDS"}')).toBe('2 lb');
  });

  it('keeps the unit the merchant chose: grams stay grams', () => {
    expect(formatWeight('{"value":1500,"unit":"grams"}')).toBe('1500 g');
  });

  it('is never raw JSON', () => {
    const out = formatWeight('{"value":1.6,"unit":"kilograms"}');
    expect(out).not.toContain('{');
    expect(out).not.toContain('"');
  });

  it('shows nothing for a missing or bad value', () => {
    for (const raw of [null, undefined, '', 'nope', '{}', '[]', '5', '{"value":"1","unit":"grams"}', '{"value":1,"unit":"stone"}', '{"value":-3,"unit":"grams"}']) {
      expect(formatWeight(raw)).toBeNull();
    }
  });
});

describe('readRating and readMaterials', () => {
  it('shows a rating as the merchant chose it, and hides a blank one', () => {
    expect(readRating('Waterproof 10 000 mm')).toBe('Waterproof 10 000 mm');
    expect(readRating('   ')).toBeNull();
    expect(readRating(null)).toBeNull();
  });

  it('reads materials as a list of words', () => {
    expect(readMaterials('["Recycled nylon"," Down ",""]')).toEqual(['Recycled nylon', 'Down']);
  });

  it('shows no materials for anything that is not a list of words', () => {
    for (const raw of [null, undefined, '', 'not json', '{"a":1}', '"text"', '[]', '[1,2]']) {
      expect(readMaterials(raw)).toEqual([]);
    }
  });
});

describe('specRows', () => {
  it('gives every row, in the theme order, with the theme labels', () => {
    const rows = specRows({
      specMaterials: {value: '["Nylon"]'},
      specRating: {value: 'Water-resistant'},
      specWeight: {value: '{"value":420,"unit":"grams"}'},
    });
    expect(rows.map((r) => [r.key, r.label])).toEqual([
      ['weight', 'Weight'],
      ['rating', 'Waterproof rating'],
      ['materials', 'Materials'],
    ]);
  });

  it('gives only the specs that have a value (some missing)', () => {
    const rows = specRows({specWeight: {value: '{"value":60,"unit":"grams"}'}, specRating: null});
    expect(rows.map((r) => r.key)).toEqual(['weight']);
  });

  it('gives no rows for a product with none, so the page shows no box', () => {
    expect(specRows({})).toEqual([]);
    expect(specRows({specWeight: {value: null}, specRating: {value: ''}, specMaterials: {value: '[]'}})).toEqual([]);
    expect(specRows(null)).toEqual([]);
    expect(specRows(undefined)).toEqual([]);
  });

  it('never puts JSON on the page', () => {
    const rows = specRows({specWeight: {value: '{"value":1.6,"unit":"KILOGRAMS"}'}, specMaterials: {value: '["A","B"]'}});
    for (const row of rows) expect(JSON.stringify(row.value)).not.toContain('{');
    expect(rows[1].value).toEqual(['A', 'B']);
  });
});

describe('productSeo', () => {
  it('uses the SEO fields when they are set', () => {
    expect(productSeo({title: 'Tent', description: 'plain', seo: {title: 'Best tent', description: 'Keeps the rain out.'}})).toEqual({
      title: 'Best tent',
      description: 'Keeps the rain out.',
    });
  });

  it('falls back to the product title and description', () => {
    expect(productSeo({title: 'Tent', description: 'A tent.', seo: {title: null, description: '  '}})).toEqual({
      title: 'Tent',
      description: 'A tent.',
    });
    expect(productSeo({title: 'Tent', description: 'A tent.'}).title).toBe('Tent');
    expect(productSeo(null)).toEqual({title: '', description: ''});
  });

  it('keeps a long description short', () => {
    expect(productSeo({description: 'x'.repeat(400)}).description.length).toBeLessThanOrEqual(155);
  });
});