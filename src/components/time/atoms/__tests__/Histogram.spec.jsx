import { fireEvent, render, screen } from "@testing-library/react";
import { scaleTime } from "d3";
import { vi } from "vitest";
import Histogram, { binEvents, fitTicks, formatBin } from "../Histogram";
import { isTimeRangedIn } from "../../../../selectors/helpers";

const event = (id, ...date) => ({
  id,
  datetime: new Date(...date),
  associations: [],
});
const years = [new Date(2022, 1, 1), new Date(2025, 7, 31)];
const events = [
  event("a", 2022, 1, 28),
  event("b", 2022, 2, 1),
  event("c", 2022, 2, 1),
  event("d", 2022, 2, 31),
];

describe("binEvents", () => {
  it("puts every event in exactly one bin, split at midnight", () => {
    const bins = binEvents(events, years);
    expect(bins.map((b) => b.events.map((e) => e.id))).toEqual([
      ["a"],
      ["b", "c", "d"],
    ]);
  });

  it("uses finer bins for shorter ranges", () => {
    const sizes = (end) =>
      binEvents(events, [years[0], end]).map((b) => b.events.length);
    expect(sizes(new Date(2025, 0, 1))).toEqual([1, 3]); // months
    expect(sizes(new Date(2022, 11, 1))).toEqual([3, 1]); // weeks
    expect(sizes(new Date(2022, 3, 1))).toEqual([1, 2, 1]); // days
  });

  it("cuts edge bins to the visible range and says so", () => {
    const range = [new Date(2022, 1, 15), years[1]];
    const [feb, mar] = binEvents(events, range);
    expect(formatBin(feb)).toBe("15 Feb - 28 Feb 2022");
    expect(formatBin(mar)).toBe("Mar 2022");
  });

  it("returns a range that keeps all events of the bin when zoomed into", () => {
    const { start, end, events: inBin } = binEvents(events, years)[1];
    const visible = events.filter((e) => isTimeRangedIn(e, [start, end]));
    expect(visible).toEqual(inBin);
  });
});

describe("fitTicks", () => {
  it.each([320, 700, 1024, 1440])("keeps labels apart at %ipx", (width) => {
    const scaleX = scaleTime()
      .domain([new Date(2022, 2, 1), new Date(2022, 2, 31, 23, 59)])
      .range([0, width]);
    const drawn = scaleX.ticks(fitTicks(10, scaleX)).map(scaleX);
    expect(drawn.length).toBeGreaterThan(1);
    drawn.slice(1).forEach((x, i) => {
      expect(x - drawn[i]).toBeGreaterThanOrEqual(64);
    });
  });
});

describe("Histogram", () => {
  const onSelectBin = vi.fn();
  beforeEach(() => {
    onSelectBin.mockClear();
    render(
      <svg>
        <Histogram
          events={events}
          range={years}
          scaleX={scaleTime().domain(years).range([20, 1420])}
          dims={{ width: 1440, contentHeight: 90, marginTop: 10 }}
          selected={[]}
          filterColors={["#7E57C2"]}
          coloringSet={[]}
          label="%d: %n events recorded"
          onSelectBin={onSelectBin}
          onDragStart={() => {}}
          onDrag={() => {}}
          onDragEnd={() => {}}
        />
      </svg>
    );
  });

  it("names the tallest bar until another one is hovered", () => {
    expect(screen.getByText("Mar 2022: 3 events recorded")).toBeInTheDocument();
    const feb = screen.getByLabelText("Feb 2022: 1 events recorded");
    fireEvent.mouseEnter(feb);
    expect(screen.getByText("Feb 2022: 1 events recorded")).toBeInTheDocument();
  });

  it("can be used with the keyboard", () => {
    const [feb, mar] = screen.getAllByRole("button");
    feb.focus();
    fireEvent.keyDown(feb, { key: "ArrowRight" });
    expect(mar).toHaveFocus();
    fireEvent.keyDown(mar, { key: "Enter" });
    expect(onSelectBin.mock.calls[0][0].events).toHaveLength(3);
  });
});
