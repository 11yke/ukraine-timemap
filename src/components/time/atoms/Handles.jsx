const TimelineHandles = ({ onMoveTime, backward, label }) => (
  <button
    className={`timeline-handle ${backward ? "" : "right"}`}
    aria-label={label}
    onClick={() => onMoveTime(backward ? "backwards" : "forward")}
  >
    <span className="timeline-handle__triangle" />
  </button>
);

export default TimelineHandles;
