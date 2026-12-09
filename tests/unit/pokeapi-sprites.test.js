import { describe, expect, it, vi } from 'vitest';
import { createPokeApiSprites, getDominantSvgColor } from '#integrations/pokeapi-sprites.js';

describe('PokeAPI slammer sprites', () => {
  it('looks up Dream World SVGs by slammer name and caches successful results', async () => {
    const fetchImpl = vi.fn(async (url) => {
      if (url.startsWith('https://pokeapi.co/')) {
        return {
          ok: true,
          async json() {
            return {
              sprites: {
                other: {
                  dream_world: {
                    front_default: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/dream-world/${url.endsWith('bulbasaur') ? '1' : '4'}.svg`,
                  },
                },
              },
              types: [
                { type: { name: url.endsWith('bulbasaur') ? 'grass' : 'fire' } },
                ...(url.endsWith('bulbasaur') ? [{ type: { name: 'poison' } }] : []),
              ],
            };
          },
        };
      }
      return {
        ok: true,
        async text() {
          return '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="90" height="100" fill="#88cc44"/><rect x="90" width="10" height="100" fill="#ffcc00"/></svg>';
        },
      };
    });
    const sprites = createPokeApiSprites({
      fetchImpl,
      slammerList: [{ name: 'bulbasaur' }, { name: 'charmander' }],
    });

    const firstResult = await sprites.getAll();
    const secondResult = await sprites.getAll();

    expect(firstResult).toEqual([
      {
        name: 'bulbasaur',
        svgUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/dream-world/1.svg',
        color: '#88cc44',
        types: [
          { name: 'grass', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/types/generation-ix/scarlet-violet/12.png' },
          { name: 'poison', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/types/generation-ix/scarlet-violet/4.png' },
        ],
      },
      {
        name: 'charmander',
        svgUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/dream-world/4.svg',
        color: '#88cc44',
        types: [{ name: 'fire', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/types/generation-ix/scarlet-violet/10.png' }],
      },
    ]);
    expect(secondResult).toEqual(firstResult);
    expect(fetchImpl).toHaveBeenCalledTimes(4);
  });

  it('chooses the most common rendered color and ignores transparent pixels', async () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="9" height="10" fill="#123456"/><rect x="9" width="1" height="10" fill="#abcdef"/></svg>';
    await expect(getDominantSvgColor(svg)).resolves.toBe('#123456');
    await expect(
      getDominantSvgColor('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>'),
    ).resolves.toBeNull();
  });

  it('returns a null sprite when a lookup fails or returns an unexpected URL', async () => {
    const fetchImpl = vi.fn(async (url) =>
      url.endsWith('missing')
        ? { ok: false, status: 404 }
        : {
            ok: true,
            async json() {
              return {
                sprites: { other: { dream_world: { front_default: 'https://example.com/image.svg' } } },
                types: [{ type: { name: 'electric' } }],
              };
            },
          },
    );
    const sprites = createPokeApiSprites({
      fetchImpl,
      slammerList: [{ name: 'missing' }, { name: 'invalid' }],
    });

    await expect(sprites.getAll()).resolves.toEqual([
      { name: 'missing', svgUrl: null, color: null, types: [] },
      {
        name: 'invalid',
        svgUrl: null,
        color: null,
        types: [{ name: 'electric', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/types/generation-ix/scarlet-violet/13.png' }],
      },
    ]);
  });

  it('falls back to official artwork when Dream World artwork is unavailable', async () => {
    const fetchImpl = vi.fn(async (url) => {
      if (url.startsWith('https://pokeapi.co/')) {
        return {
          ok: true,
          async json() {
            return {
              sprites: {
                other: {
                  'official-artwork': {
                    front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
                  },
                },
              },
              types: [{ type: { name: 'electric' } }],
            };
          },
        };
      }
      return {
        ok: true,
        async text() {
          return '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#ffe066"/></svg>';
        },
      };
    });
    const sprites = createPokeApiSprites({
      fetchImpl,
      slammerList: [{ name: 'pikachu' }],
    });

    await expect(sprites.getAll()).resolves.toEqual([
      {
        name: 'pikachu',
        svgUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
        color: '#ffe066',
        types: [{ name: 'electric', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/types/generation-ix/scarlet-violet/13.png' }],
      },
    ]);
  });
});