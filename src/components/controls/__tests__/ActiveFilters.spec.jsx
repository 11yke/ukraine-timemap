import { vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import ActiveFilters from "../ActiveFilters";
import { countEventsByFilter } from "../../../common/utilities";

const roads = { filter_paths: ["Area", "Roads/Highways"] };
const homes = { filter_paths: ["Area", "Residential"] };
const props = {
  filters: [roads, homes],
  filterColors: ["red", "blue"],
  language: "en-US",
  onRemove: vi.fn(),
  onClear: vi.fn(),
};

describe("<ActiveFilters />", () => {
  it("names each filter in full and removes it", () => {
    render(
      <ActiveFilters
        {...props}
        activeFilters={["Area/Roads/Highways", "Area/Residential"]}
        coloringSet={[["Area/Roads/Highways"], ["Area/Residential"]]}
      />
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Remove filter: Roads/Highways" })
    );
    expect(props.onRemove).toHaveBeenCalledWith("Area/Roads/Highways", [
      "Area/Roads/Highways",
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(props.onClear).toHaveBeenCalledTimes(1);
  });

  it("shows a group once, and filters without a colour too", () => {
    render(
      <ActiveFilters
        {...props}
        activeFilters={["Area/Residential", "Area", "Other"]}
        coloringSet={[["Area/Residential", "Area"]]}
      />
    );
    expect(
      screen.getByRole("button", { name: "Remove filter: Area" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Remove filter: Other" })
    ).toBeInTheDocument();
  });
});

describe("countEventsByFilter", () => {
  it("counts an event once in a group", () => {
    const events = [
      { associations: [roads, homes] },
      { associations: [homes] },
      { associations: [] },
    ];
    expect(countEventsByFilter(events)).toEqual({
      Area: 2,
      "Area/Roads/Highways": 1,
      "Area/Residential": 2,
    });
  });
});
