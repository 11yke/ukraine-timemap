import copy from "../../common/data/copy.json";
import { getFilterLabel } from "../../common/utilities";

/** Names the active filters and their colours. Each of them can be removed */
const ActiveFilters = ({
  filters,
  activeFilters,
  coloringSet,
  filterColors,
  language,
  onRemove,
  onClear,
}) => {
  const { remove_filter: remove, clear_filters: clear } =
    copy[language].toolbar;
  const colored = coloringSet.flat();
  const groups = [
    ...coloringSet,
    ...activeFilters.filter((key) => !colored.includes(key)).map((k) => [k]),
  ];

  if (activeFilters.length === 0) return null;

  return (
    <ul className="active-filters">
      {groups.map((keys, idx) => {
        // A group of filters is known by its parent
        const label =
          keys.length > 1
            ? keys[0].split("/")[0]
            : getFilterLabel(filters, keys[0]);

        return (
          <li key={keys.join()}>
            <button
              className="filter-chip"
              aria-label={remove.replace("%s", label)}
              onClick={() => onRemove(keys[keys.length - 1], keys)}
            >
              <span
                className="filter-dot"
                style={{ background: filterColors[idx] }}
              />
              {label}
              <i className="material-icons" aria-hidden="true">
                close
              </i>
            </button>
          </li>
        );
      })}
      {groups.length > 1 && (
        <li>
          <button className="filter-chip" onClick={onClear}>
            {clear}
          </button>
        </li>
      )}
    </ul>
  );
};

export default ActiveFilters;
