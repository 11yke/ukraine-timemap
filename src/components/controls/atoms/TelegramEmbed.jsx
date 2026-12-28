/*
 * Adapted from https://github.com/cudr/react-telegram-embed
 */
import { Component } from "react";

// Telegram keeps 7px on the left for the tail of its speech bubble. The frame hangs
// out by that much, so the message has the same gap on both sides.
const styles = {
  width: "calc(100% + 7px)",
  marginLeft: "-7px",
  border: "none",
  overflow: "hidden",
};

// Telegram's own dark is navy. Its "tme" mode is a neutral dark, but it adds 5px
// above and 10px on the other sides, which would break the gap between sources.
const neutralDarkStyles = {
  ...styles,
  width: "calc(100% + 27px)",
  marginLeft: undefined,
  margin: "-5px -10px -10px -17px",
};

const containerStyles = { overflow: "hidden" };

/**
 * Simple Component for Telegram embedding
 * @extends Component
 */

class TelegramEmbed extends Component {
  constructor(props) {
    super(props);

    this.state = {
      src: this.props.src,
      id: "",
      height: "80px",
    };
    this.messageHandler = this.messageHandler.bind(this);
    this.urlObj = document.createElement("a");
  }

  componentDidMount() {
    window.addEventListener("message", this.messageHandler);

    this.iFrame.addEventListener("load", () => {
      this.checkFrame(this.state.id);
    });
  }

  componentWillUnmount() {
    window.removeEventListener("message", this.messageHandler);
  }

  messageHandler({ data, source }) {
    if (
      !data ||
      typeof data !== "string" ||
      source !== this.iFrame.contentWindow
    ) {
      return;
    }

    const action = JSON.parse(data);

    if (action.event === "resize" && action.height) {
      this.setState({
        height: action.height + "px",
      });
    }
  }

  checkFrame(id) {
    this.iFrame.contentWindow.postMessage(
      JSON.stringify({ event: "visible", frame: id }),
      "*"
    );
  }

  UNSAFE_componentWillReceiveProps({ src }) {
    if (this.state.src !== src) {
      this.urlObj.href = src;
      const id = `telegram-post${this.urlObj.pathname.replace(
        /[^a-z0-9_]/gi,
        "-"
      )}`;

      this.setState({ src, id }, () => this.checkFrame(id));
    }
  }

  render() {
    const { src, height } = this.state;
    const { container } = this.props;
    const embedSrc = new URL(src);
    embedSrc.searchParams.append("embed", "1");
    embedSrc.searchParams.append("userpic", "false");
    if (this.props.isDark) {
      embedSrc.searchParams.append("dark", "1");
      embedSrc.searchParams.append("mode", "tme");
    }

    return (
      <div data-sharing-id={container} style={containerStyles}>
        <iframe
          scrolling="no" // else Safari keeps room for a scrollbar
          title={src}
          loading="lazy"
          ref={(node) => (this.iFrame = node)}
          src={embedSrc.toString()}
          height={height}
          id={
            "telegram-post" + this.urlObj.pathname.replace(/[^a-z0-9_]/gi, "-")
          }
          style={this.props.isDark ? neutralDarkStyles : styles}
        />
      </div>
    );
  }
}

export default TelegramEmbed;
