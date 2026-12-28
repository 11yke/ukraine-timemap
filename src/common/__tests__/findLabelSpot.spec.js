import { findLabelSpot } from "../utilities";

describe("findLabelSpot", () => {
  const point = [100, 100];
  const size = [40, 16];

  it("puts the label to the right when nothing is in the way", () => {
    expect(findLabelSpot(point, size, [])).toEqual([108, 92, 148, 108]);
  });

  it("moves to the next free side, clear of what is there", () => {
    const onTheRight = [100, 90, 160, 110];
    expect(findLabelSpot(point, size, [onTheRight])).toEqual([52, 92, 92, 108]);
  });

  it("gives up when every spot is taken", () => {
    expect(findLabelSpot(point, size, [[0, 0, 200, 200]])).toBeUndefined();
  });
});
