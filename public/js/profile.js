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
      const spritesByName = new Map(data.map(({ name, svgUrl, color }) => [name, { svgUrl, color }]));
      slammerSection.querySelectorAll('img[data-pokemon-name]').forEach((image) => {
        const sprite = spritesByName.get(image.dataset.pokemonName);
        if (sprite?.svgUrl) {
          image.src = sprite.svgUrl;
        }
        if (sprite?.color) {
          image.closest('.slammer-card')?.style.setProperty('--slammer-color', sprite.color);
        }
      });
    })
    .catch(() => {
      // Leave the sprite blank when the API is unavailable.
    });
}
