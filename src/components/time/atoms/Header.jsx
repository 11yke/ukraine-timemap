import { timeFormat } from "d3";

const TimelineHeader = ({ title, from, to, onClick, hideInfo, resetTest, resetClick, canReset, isFolded, toggleLabel }) => {
  const d0 = from && timeFormat("%-d %b %Y")(from);
  const d1 = to && timeFormat("%-d %b %Y")(to);
  return (
    <div className="timeline-header">
      <div className="timeline-toggle">
        <button
          aria-label={toggleLabel}
          aria-expanded={!isFolded}
          onClick={() => onClick()}
        >
          <i className="arrow-down" />
        </button>
      </div>
      <div className={`timeline-info ${hideInfo ? "hidden" : ""}`}>
        <p role="status" dangerouslySetInnerHTML={{ __html: title }} />
        <p>
          {d0} – {d1}
          {canReset && (
            <button className="reset-button" onClick={() => resetClick()}>
              {resetTest}
            </button>
          )}
        </p>
        <div className="timeline-notice">
          <i className="material-icons" aria-hidden="true">warning</i> No verified incidents are being added after Aug 2025.
        </div>
      </div>
    </div>
  );
};

export default TimelineHeader;
