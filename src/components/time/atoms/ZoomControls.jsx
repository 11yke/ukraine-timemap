const DEFAULT_ZOOM_LEVELS = [
  { label: "20 years", duration: 10512000 },
  { label: "2 years", duration: 1051200 },
  { label: "3 months", duration: 129600 },
  { label: "3 days", duration: 4320 },
  { label: "12 hours", duration: 720 },
  { label: "1 hour", duration: 60 },
];

function zoomIsActive(duration, extent, max) {
  if (duration >= max && extent >= max) {
    return true;
  }
  return duration === extent;
}

const TimelineZoomControls = ({ extent, zoomLevels, onApplyZoom, label }) => {
  function renderZoom(zoom, idx) {
    const max = zoomLevels.reduce((acc, vl) =>
      acc.duration < vl.duration ? vl : acc
    );
    const isActive = zoomIsActive(zoom.duration, extent, max.duration);
    return (
      <button
        className={`zoom-level-button ${isActive ? "active" : ""}`}
        aria-pressed={isActive}
        onClick={() => onApplyZoom(zoom)}
        key={idx}
      >
        {zoom.label}
      </button>
    );
  }

  if (zoomLevels.length === 0) {
    zoomLevels = DEFAULT_ZOOM_LEVELS;
  }
  return (
    <div className="zoom-controls" role="group" aria-label={label}>
      {zoomLevels.map((z, idx) => renderZoom(z, idx))}
    </div>
  );
};

export default TimelineZoomControls;
