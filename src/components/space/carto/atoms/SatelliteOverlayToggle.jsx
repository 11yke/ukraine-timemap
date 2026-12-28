import copy from "../../../../common/data/copy.json";
import { language } from "../../../../common/utilities";
import { ToolbarButton } from "../../../controls/atoms/ToolbarButton";

const SatelliteOverlayToggle = ({ isUsingSatellite, toggleSatellite }) => (
  <ToolbarButton
    label={copy[language].tiles[isUsingSatellite ? "default" : "satellite"]}
    iconKey={isUsingSatellite ? "map" : "satellite_alt"}
    onClick={toggleSatellite}
  />
);

export default SatelliteOverlayToggle;
