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
