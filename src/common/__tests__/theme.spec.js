import { getPreferredTheme, saveTheme } from "../theme";

describe("getPreferredTheme", () => {
  afterEach(() => {
    localStorage.clear();
    delete window.matchMedia;
  });

  it("follows the device until the reader chooses", () => {
    expect(getPreferredTheme()).toBe("light");
    window.matchMedia = () => ({ matches: true });
    expect(getPreferredTheme()).toBe("dark");
    saveTheme("dim");
    expect(getPreferredTheme()).toBe("dim");
  });

  it("ignores a stored theme it doesn't know", () => {
    saveTheme("sepia");
    expect(getPreferredTheme()).toBe("light");
  });
});
