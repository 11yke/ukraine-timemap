import { useEffect, useRef, useState } from "react";
import {
  drag as d3Drag,
  max,
  pairs,
  scaleLinear,
  select,
  timeDay,
  timeFormat,
  timeMonday,
  timeMonth,
} from "d3";
import {
  calculateColorPercentages,
  zipColorsToPercentages,
} from "../../../common/utilities";

const DAY_MS = 24 * 60 * 60 * 1000;
const AXIS_LABEL_HEIGHT = 38; // room for the date ticks and the readout
const BASELINE_OFFSET = 4;
const BAR_GAP = 2;
const MIN_BAR_HEIGHT = 2; // a bin with a single event must stay visible
const MAX_BAR_WIDTH = 48;
const MIN_TICK_GAP = 72; // the widest label is about 60px in Firefox

export const getBaseline = (dims) => dims.contentHeight - BASELINE_OFFSET;

/**
 * The most ticks whose labels don't touch. D3 takes the number as a hint and may
 * draw many more, so this looks at the ticks it really draws.
 */
export const fitTicks = (ticks, scaleX) => {
  const collide = (count) =>
    pairs(
      // a label on the left edge starts at its tick instead of being centred
      scaleX
        .ticks(count)
        .map(scaleX)
        .map((x) => (x < 32 ? x + 24 : x))
    ).some(([a, b]) => b - a < MIN_TICK_GAP);
  while (ticks > 1 && collide(ticks)) ticks--;
  return ticks;
};

/** Months for multi-year ranges, weeks up to about a year, days up to two months. */
export function getBinInterval([start, end]) {
  const days = (end - start) / DAY_MS;
  if (days > 400) return timeMonth;
  if (days > 62) return timeMonday;
  return timeDay;
}

/**
 * Group events into calendar bins. Bins at the edges are cut to the visible
 * range, so a partial month is reported (and drawn) as a partial month.
 */
export function binEvents(events, range) {
  const interval = getBinInterval(range);
  const bins = new Map();
  events.forEach((event) => {
    const floor = interval.floor(event.datetime);
    const key = floor.getTime();
    if (!bins.has(key)) {
      bins.set(key, {
        key,
        start: new Date(Math.max(floor, range[0])),
        // inclusive end: midnight belongs to the next bin
        end: new Date(Math.min(interval.offset(floor, 1) - 1, range[1])),
        events: [],
      });
    }
    bins.get(key).events.push(event);
  });
  return [...bins.values()].sort((a, b) => a.key - b.key);
}

export function formatBin({ start, end }) {
  const day = timeFormat("%d %b %Y");
  if (timeDay.floor(start) >= timeDay.floor(end)) return day(start);
  const isWholeMonth =
    start <= timeMonth.floor(start) && end >= timeMonth.offset(start, 1) - 1;
  if (isWholeMonth) return timeFormat("%b %Y")(start);
  const isSameYear = start.getFullYear() === end.getFullYear();
  return `${isSameYear ? timeFormat("%d %b")(start) : day(start)} - ${day(
    end
  )}`;
}

const TimelineHistogram = ({
  events,
  range,
  scaleX,
  dims,
  selected,
  filterColors,
  coloringSet,
  label,
  onSelectBin,
  onDragStart,
  onDrag,
  onDragEnd,
}) => {
  const ref = useRef(null);
  const [activeKey, setActiveKey] = useState(null);
  const [tabKey, setTabKey] = useState(null);

  // Bars cover the area used for panning, so they have to pan as well.
  // d3 swallows the click that follows a real drag.
  useEffect(() => {
    select(ref.current).call(
      d3Drag().on("start", onDragStart).on("drag", onDrag).on("end", onDragEnd)
    );
  }, [onDragStart, onDrag, onDragEnd]);

  const bins = scaleX ? binEvents(events, range) : [];
  const peak = max(bins, (bin) => bin.events.length);
  const top = dims.marginTop + AXIS_LABEL_HEIGHT;
  const baseline = getBaseline(dims);
  const scaleHeight = scaleLinear()
    .domain([0, peak || 1])
    .range([0, baseline - top]);
  const selectedIds = new Set(selected.map((event) => event.id));

  const describe = (bin) =>
    label.replace("%d", formatBin(bin)).replace("%n", bin.events.length);

  const isSelected = (bin) =>
    bin.events.some((event) => selectedIds.has(event.id));

  // The readout names the bar under the pointer or keyboard focus, else the
  // one whose events are open, else the tallest one
  const readout =
    bins.find((bin) => bin.key === activeKey) ||
    bins.find(isSelected) ||
    bins.find((bin) => bin.events.length === peak);
  const tabStop = bins.some((bin) => bin.key === tabKey)
    ? tabKey
    : bins[0]?.key;

  function onKeyDown(event, bin) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step) {
      const sibling =
        step < 0
          ? event.currentTarget.previousElementSibling
          : event.currentTarget.nextElementSibling;
      if (sibling?.getAttribute("role") === "button") sibling.focus();
    } else if (event.key === "Enter" || event.key === " ") {
      onSelectBin(bin);
    } else {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  function renderBar(bin) {
    const x0 = scaleX(bin.start);
    const slot = Math.max(1, scaleX(bin.end) - x0);
    const width = Math.min(MAX_BAR_WIDTH, Math.max(1, slot - BAR_GAP));
    const x = x0 + (slot - width) / 2;
    const height = Math.max(MIN_BAR_HEIGHT, scaleHeight(bin.events.length));
    const colors = Object.entries(
      zipColorsToPercentages(
        filterColors,
        calculateColorPercentages(bin.events, coloringSet)
      )
    );
    let y = baseline;

    return (
      <g
        key={bin.key}
        className={`histogram-bin ${bin === readout ? "active" : ""}`}
        role="button"
        tabIndex={bin.key === tabStop ? 0 : -1}
        aria-label={describe(bin)}
        onClick={() => onSelectBin(bin)}
        onKeyDown={(event) => onKeyDown(event, bin)}
        onMouseEnter={() => setActiveKey(bin.key)}
        onMouseLeave={() => setActiveKey(null)}
        onFocus={() => {
          setActiveKey(bin.key);
          setTabKey(bin.key);
        }}
        onBlur={() => setActiveKey(null)}
      >
        <rect
          className="histogram-hit"
          x={x0}
          y={top}
          width={slot}
          height={dims.contentHeight - top}
        />
        <rect
          className="histogram-base"
          x={x}
          y={baseline - height}
          width={width}
          height={height}
        />
        {colors.map(([color, share]) => {
          y -= height * share;
          return (
            <rect
              key={color}
              className="histogram-bar"
              x={x}
              y={y}
              width={width}
              height={height * share}
              fill={color}
            />
          );
        })}
        {isSelected(bin) && (
          <rect
            className="histogram-selected"
            x={x}
            y={baseline}
            width={width}
            height={BASELINE_OFFSET}
          />
        )}
      </g>
    );
  }

  function renderReadout() {
    const x = scaleX(readout.start);
    const isRightHalf = x > dims.width / 2;
    return (
      <text
        className="histogram-readout"
        x={isRightHalf ? scaleX(readout.end) : x}
        y={top - 4}
        textAnchor={isRightHalf ? "end" : "start"}
        aria-hidden="true"
      >
        {describe(readout)}
      </text>
    );
  }

  return (
    <g ref={ref} clipPath="url(#clip)">
      {bins.map(renderBar)}
      {readout && renderReadout()}
    </g>
  );
};

export default TimelineHistogram;
