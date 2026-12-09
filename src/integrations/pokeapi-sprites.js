import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const { slammers } = JSON.parse(readFileSync(new URL('../slammers.json', import.meta.url), 'utf8'));
const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2/pokemon/';
const POKEAPI_SPRITE_PREFIX = 'https://raw.githubusercontent.com/PokeAPI/sprites/';
const TYPE_ICON_BASE_URL = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/types/generation-ix/scarlet-violet/';
const TYPE_IDS = {
  normal: 1,
  fighting: 2,
  flying: 3,
  poison: 4,
  ground: 5,
  rock: 6,
  bug: 7,
  ghost: 8,
  steel: 9,
  fire: 10,
  water: 11,
  grass: 12,
  electric: 13,
  psychic: 14,
  ice: 15,
  dragon: 16,
  dark: 17,
  fairy: 18,
};

export async function getDominantSvgColor(svgMarkup) {
  const input = Buffer.isBuffer(svgMarkup) ? svgMarkup : (typeof svgMarkup === 'string' ? Buffer.from(svgMarkup) : null);
  if (!input || input.byteLength > 1_000_000) {
    return null;
  }

  try {
    const { data, info } = await sharp(input, {
      density: 96,
      limitInputPixels: 1_000_000,
    })
      .resize({ width: 128, height: 128, fit: 'inside', withoutEnlargement: true })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const colorBuckets = new Map();

    for (let index = 0; index < data.length; index += info.channels) {
      const red = data[index];
      const green = data[index + 1];
      const blue = data[index + 2];
      const alpha = data[index + 3];
      if (alpha < 200) {
        continue;
      }

      const bucket = (red >> 3) * 1024 + (green >> 3) * 32 + (blue >> 3);
      const current = colorBuckets.get(bucket) ?? { count: 0, red: 0, green: 0, blue: 0 };
      current.count += 1;
      current.red += red;
      current.green += green;
      current.blue += blue;
      colorBuckets.set(bucket, current);
    }

    let dominant = null;
    for (const candidate of colorBuckets.values()) {
      if (!dominant || candidate.count > dominant.count) {
        dominant = candidate;
      }
    }

    if (!dominant) {
      return null;
    }

    const toHex = (value) => Math.round(value / dominant.count).toString(16).padStart(2, '0');
    return `#${toHex(dominant.red)}${toHex(dominant.green)}${toHex(dominant.blue)}`;
  } catch {
    return null;
  }
}

export function createPokeApiSprites({ logger, fetchImpl = fetch, slammerList = slammers, cacheTtlMs = 60 * 60 * 1000 }) {
  const cache = new Map();

  async function fetchDreamWorldSvg(name) {
    const cached = cache.get(name);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.promise;
    }

    const promise = (async () => {
      try {
        const response = await fetchImpl(`${POKEAPI_BASE_URL}${encodeURIComponent(name.toLowerCase())}`, {
          headers: { accept: 'application/json' },
          signal: AbortSignal.timeout(10_000),
        });
        if (!response.ok) {
          logger?.warn({ name, status: response.status }, 'PokeAPI sprite lookup failed');
          return { svgUrl: null, color: null, types: [] };
        }

        const pokemon = await response.json();
        const types = (pokemon?.types ?? [])
          .map(({ type }) => type?.name)
          .filter((typeName) => Object.hasOwn(TYPE_IDS, typeName))
          .map((typeName) => ({
            name: typeName,
            iconUrl: `${TYPE_ICON_BASE_URL}${TYPE_IDS[typeName]}.png`,
          }));
        const candidates = [
          pokemon?.sprites?.other?.dream_world?.front_default,
          pokemon?.sprites?.other?.['official-artwork']?.front_default,
          pokemon?.sprites?.other?.home?.front_default,
          pokemon?.sprites?.front_default,
        ];
        const spriteUrl = candidates.find((candidate) =>
          typeof candidate === 'string'
          && candidate.startsWith(POKEAPI_SPRITE_PREFIX)
          && /\.(?:svg|png)$/i.test(candidate),
        ) ?? null;
        if (!spriteUrl) {
          return { svgUrl: null, color: null, types };
        }

        try {
          const spriteResponse = await fetchImpl(spriteUrl, {
            headers: { accept: spriteUrl.toLowerCase().endsWith('.svg') ? 'image/svg+xml' : 'image/png' },
            signal: AbortSignal.timeout(10_000),
          });
          if (!spriteResponse.ok) {
            return { svgUrl: spriteUrl, color: null, types };
          }
          const spriteBuffer = Buffer.from(await spriteResponse.arrayBuffer?.() ?? await spriteResponse.text());
          const color = await getDominantSvgColor(spriteBuffer);
          return { svgUrl: spriteUrl, color, types };
        } catch (error) {
          logger?.warn({ err: error, name }, 'PokeAPI sprite color lookup failed');
          return { svgUrl: spriteUrl, color: null, types };
        }
      } catch (error) {
        logger?.warn({ err: error, name }, 'PokeAPI sprite lookup failed');
        return { svgUrl: null, color: null, types: [] };
      }
    })();

    cache.set(name, { promise, expiresAt: Date.now() + cacheTtlMs });
    return promise;
  }

  return {
    async getAll() {
      return Promise.all(
        slammerList.map(async ({ name }) => ({
          name,
          ...(await fetchDreamWorldSvg(name)),
        })),
      );
    },
  };
}