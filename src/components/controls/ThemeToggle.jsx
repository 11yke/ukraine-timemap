import { ToolbarButton } from "./atoms/ToolbarButton";
import copy from "../../common/data/copy.json";
import { THEMES, applyTheme, saveTheme } from "../../common/theme";

const ICONS = { light: "light_mode", dim: "brightness_6", dark: "dark_mode" };

/** Steps through light, dim and dark */
export const ThemeToggle = ({ theme, language, onChange }) => {
  const next = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];

  function change() {
    const update = () => applyTheme(next);
    if (document.startViewTransition) document.startViewTransition(update);
    else update();
    saveTheme(next);
    onChange(next);
  }

  return (
    <ToolbarButton
      label={copy[language].toolbar.themes[theme]}
      iconKey={ICONS[theme]}
      onClick={change}
    />
  );
};

ThemeToggle.tabsRole = "Tab";
