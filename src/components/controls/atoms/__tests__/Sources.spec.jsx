import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Sources from "../Sources";

const links = (n) =>
  Array.from({ length: n }, (_, i) => ({ src: `https://example.org/${i}` }));

describe("<Sources />", () => {
  it("shows up to three sources without a button", () => {
    render(<Sources media={links(3)} title="Kharkiv" language="en-US" />);
    expect(screen.getAllByRole("link")).toHaveLength(3);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("keeps the rest behind a button that opens all of them", () => {
    render(<Sources media={links(5)} title="Kharkiv" language="en-US" />);
    expect(screen.getAllByRole("link")).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Show all 5 sources" }));
    expect(screen.getAllByRole("link")).toHaveLength(3 + 5);
  });

  it("covers graphic sources until the reader asks for them", () => {
    const media = [{ src: "https://example.org/1", graphic: true }];
    render(<Sources media={media} title="Kharkiv" language="en-US" />);
    expect(screen.queryByRole("link")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /graphic content/i }));
    expect(screen.getByRole("link")).toBeInTheDocument();
  });

  it("says where a link leads", () => {
    const media = [
      { src: "https://t.me/c/1675223124/55662" },
      { src: "https://www.youtube.com/watch?v=abc" },
      { src: "suspilne.media/123" },
    ];
    render(<Sources media={media} title="Kharkiv" language="en-US" />);
    const [channel, video, article] = screen.getAllByRole("link");
    expect(channel).toHaveTextContent("Open on Telegram");
    expect(channel).toHaveTextContent("members only");
    expect(video).toHaveTextContent("Open on YouTube");
    expect(article).toHaveAttribute("href", "https://suspilne.media/123");
  });
});
