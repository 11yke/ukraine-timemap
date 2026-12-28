import { DEFAULT_CHECKBOX_COLOR } from "../../common/constants";

const Checkbox = ({
  label,
  count,
  isActive,
  onClickCheckbox,
  color,
  styleProps,
}) => {
  const checkboxColor = color ? color : DEFAULT_CHECKBOX_COLOR;
  const baseStyles = {
    checkboxStyles: {
      background: isActive ? checkboxColor : "none",
      border: `2px solid ${checkboxColor}`,
    },
  };
  const containerStyles = styleProps ? styleProps.containerStyles : {};
  const checkboxStyles = styleProps
    ? styleProps.checkboxStyles
    : baseStyles.checkboxStyles;

  const generatedId = label.toLowerCase().replaceAll(" ", "-");
  const onClickCheckboxWrapper = (e) => {
    // stop propagation in order to call method only one time
    e.stopPropagation();
    onClickCheckbox(e);
  };
  return (
    <div
      className={isActive ? "item active" : "item"}
      onClick={onClickCheckboxWrapper}
    >
      <button
        id={generatedId}
        role="checkbox"
        aria-checked={isActive}
        onClick={onClickCheckboxWrapper}
      >
        <div className="border" style={containerStyles}>
          <div className="checkbox" style={checkboxStyles} />
        </div>
      </button>
      <label htmlFor={generatedId}>{label}</label>
      {count && <span className="item-count">{count}</span>}
    </div>
  );
};

export default Checkbox;
