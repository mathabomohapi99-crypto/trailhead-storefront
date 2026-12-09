import {readdirSync, readFileSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';

// No waterproof rating may be written in the code: the filter's values come from the Storefront API
function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...sourceFiles(full));
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\.ts$/.test(name) && !name.includes('.generated.')) out.push(full);
  }
  return out;
}

describe('no rating typed into the code', () => {
  it('has no rating value in any source file', () => {
    const banned = /Waterproof \d|Water-resistant|Not waterproof|filter\.p\.m\.custom\.waterproof_rating/i;
    const offenders = sourceFiles(join(process.cwd(), 'app')).filter((f) => banned.test(readFileSync(f, 'utf8')));
    expect(offenders).toEqual([]);
  });
});