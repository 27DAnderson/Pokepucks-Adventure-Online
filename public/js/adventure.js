/* Toggle the adventure map between its normal view and a modal lightbox. */
(function () {
  const button = document.getElementById('map-zoom');
  const mapColumn = document.querySelector('.map-column');

  if (!button || !mapColumn) {
    return;
  }

  function setZoomed(zoomed) {
    mapColumn.classList.toggle('map-zoomed', zoomed);
    document.body.classList.toggle('map-lightbox-open', zoomed);
    mapColumn.setAttribute('aria-modal', String(zoomed));
    button.setAttribute('aria-pressed', String(zoomed));
    button.setAttribute('aria-label', zoomed ? 'Close expanded map' : 'Open expanded map');
    button.querySelector('.map-zoom-label').textContent = zoomed ? 'Zoom out' : 'Zoom in';
    button.querySelector('.map-zoom-icon').textContent = zoomed ? '−' : '+';

    if (zoomed) {
      button.focus();
    }
  }

  button.addEventListener('click', function () {
    setZoomed(!mapColumn.classList.contains('map-zoomed'));
  });

  document.addEventListener('click', function (event) {
    if (mapColumn.classList.contains('map-zoomed') && !mapColumn.contains(event.target)) {
      setZoomed(false);
    }
  });

  document.addEventListener('keydown', function (event) {
    if (!mapColumn.classList.contains('map-zoomed')) {
      return;
    }

    if (event.key === 'Escape') {
      setZoomed(false);
      button.focus();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      button.focus();
    }
  });
})();
