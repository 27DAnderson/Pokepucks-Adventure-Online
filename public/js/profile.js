const bannerSelect = document.querySelector('#profile-banner');
const profileBanner = document.querySelector('.name-banner');

if (bannerSelect && profileBanner) {
  bannerSelect.addEventListener('change', () => {
    const selectedBanner = bannerSelect.selectedOptions[0];

    if (selectedBanner.dataset.colorStart && selectedBanner.dataset.colorEnd) {
      profileBanner.style.setProperty('--banner-color-start', selectedBanner.dataset.colorStart);
      profileBanner.style.setProperty('--banner-color-end', selectedBanner.dataset.colorEnd);
    }
  });
}

const slammerSection = document.querySelector('.slammers[data-sprite-api="true"]');

if (slammerSection) {
  fetch('/api/v1/slammers/sprites', { headers: { accept: 'application/json' } })
    .then((response) => {
      if (!response.ok) {
        throw new Error('Unable to load Pokémon sprites');
      }
      return response.json();
    })
    .then(({ data }) => {
      const spritesByName = new Map(data.map(({ name, svgUrl, color, types }) => [name, { svgUrl, color, types }]));
      slammerSection.querySelectorAll('img[data-pokemon-name]').forEach((image) => {
        const sprite = spritesByName.get(image.dataset.pokemonName);
        if (sprite?.svgUrl) {
          image.src = sprite.svgUrl;
        }
        if (sprite?.color) {
          image.closest('.slammer-card, .slammer-slot')?.style.setProperty('--slammer-color', sprite.color);
        }
      });
      slammerSection.querySelectorAll('.pokemon-types[data-pokemon-name]').forEach((container) => {
        const sprite = spritesByName.get(container.dataset.pokemonName);
        if (!sprite?.types?.length) {
          return;
        }

        container.replaceChildren(
          ...sprite.types.map(({ name, iconUrl }) => {
            const icon = document.createElement('img');
            icon.src = iconUrl;
            icon.alt = `${name} type`;
            icon.title = `${name} type`;
            icon.className = 'pokemon-type-icon';
            icon.loading = 'lazy';
            icon.decoding = 'async';
            return icon;
          }),
        );
      });
    })
    .catch(() => {
      // Leave the sprite blank when the API is unavailable.
    });
}
