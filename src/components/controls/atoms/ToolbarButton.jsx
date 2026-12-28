export function ToolbarButton({
  isActive,
  iconKey,
  onClick,
  label,
  count = 0,
  disabled,
}) {
  return (
    <button
      className={isActive ? "toolbar-tab active" : "toolbar-tab"}
      aria-label={count ? `${label}, ${count}` : label}
      aria-pressed={isActive}
      disabled={disabled}
      onClick={onClick}
    >
      <i className="material-icons" aria-hidden="true">
        {iconKey}
      </i>
      {count > 0 && <span className="tab-count">{count}</span>}
      <div className="tab-caption">{label}</div>
    </button>
  );
}
