export function ToolbarButton({ isActive, iconKey, onClick, label }) {
  return (
    <button
      className={isActive ? "toolbar-tab active" : "toolbar-tab"}
      aria-label={label}
      aria-pressed={!!isActive}
      onClick={onClick}
    >
      <i className="material-icons" aria-hidden="true">
        {iconKey}
      </i>
      <div className="tab-caption">{label}</div>
    </button>
  );
}

// https://github.com/reactjs/react-tabs#set-tabsrole
ToolbarButton.tabsRole = "Tab";
