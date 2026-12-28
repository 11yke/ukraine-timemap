import { createRef, Component } from "react";
import { axisBottom, timeFormat, select } from "d3";
import { setD3Locale } from "../../common/utilities";

const TEXT_HEIGHT = 15;
setD3Locale();
class TimelineAxis extends Component {
  constructor() {
    super();
    this.xAxis0Ref = createRef();
    this.xAxis1Ref = createRef();
    this.state = {
      isInitialized: false,
    };
  }

  componentDidUpdate() {
    let fstFmt, sndFmt;

    // 10yrs
    if (this.props.extent > 5256000) {
      fstFmt = "%Y";
      sndFmt = "";
      // 1yr
    } else if (this.props.extent > 43200) {
      sndFmt =
        this.props.isHistogram && this.props.extent > 576000
          ? "%b %Y" // monthly bars, over 400 days
          : "%d %b";
      fstFmt = "";
    } else {
      sndFmt = "%d %b";
      // fstFmt = "%H:%M";
      fstFmt = "";
    }

    let { marginTop } = this.props.dims;
    if (this.props.scaleX) {
      this.x0 = axisBottom(this.props.scaleX)
        .ticks(this.props.ticks)
        .tickPadding(marginTop + 30)
        .tickSize(100 - TEXT_HEIGHT - marginTop)
        .tickFormat(timeFormat(fstFmt));

      this.x1 = axisBottom(this.props.scaleX)
        .ticks(this.props.ticks)
        .tickPadding(marginTop)
        .tickSize(0)
        .tickFormat(timeFormat(sndFmt));

      if (!this.state.isInitialized) this.setState({ isInitialized: true });
    }

    if (this.state.isInitialized) {
      select(this.xAxis0Ref.current)
        .transition()
        .duration(this.props.transitionDuration)
        .call(this.x0);

      select(this.xAxis1Ref.current)
        .transition()
        .duration(this.props.transitionDuration)
        .call(this.x1);

      // A label on the very left edge starts there, so it isn't cut off
      select(this.xAxis1Ref.current)
        .selectAll(".tick text")
        .attr("text-anchor", (d) =>
          this.props.scaleX(d) < 32 ? "start" : null
        );
    }
  }

  render() {
    // Zooming into a bar puts a tick on the very edge: don't cut its label
    const labelClip = this.props.isHistogram ? undefined : "url(#clip)";
    return (
      <>
        <g
          ref={this.xAxis0Ref}
          transform={`translate(0, 24)`}
          clipPath="url(#clip)"
          className="axis xAxis"
        />
        <g
          ref={this.xAxis1Ref}
          transform={`translate(0, ${this.props.dims.marginTop})`}
          clipPath={labelClip}
          className="axis xAxis"
        />
      </>
    );
  }
}

export default TimelineAxis;
