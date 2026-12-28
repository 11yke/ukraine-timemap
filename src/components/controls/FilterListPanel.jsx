import { useMemo } from "react";
import Checkbox from "../atoms/Checkbox";
import { marked } from "marked";
import {
  aggregateFilterPaths,
  countEventsByFilter,
  getFilterIdxFromColorSet,
  getFilterLabel,
} from "../../common/utilities";

/** recursively get an array of node keys to toggle */
function getFiltersToToggle(filter, activeFilters) {
  const [key, children] = filter;

  const turningOff = activeFilters.includes(key);
  const childKeys = Object.entries(children)
    .flatMap((filter) => getFiltersToToggle(filter, activeFilters))
    .filter((child) => activeFilters.includes(child) === turningOff);

  childKeys.push(key);
  return childKeys;
}

function FilterListPanel({
  filters,
  activeFilters,
  onSelectFilter,
  language,
  coloringSet,
  filterColors,
  title,
  description,
  events,
}) {
  const counts = useMemo(() => countEventsByFilter(events), [events]);

  function createNodeComponent(filter, depth) {
    const [key, children] = filter;
    const label = getFilterLabel(filters, key);
    const matchingKeys = getFiltersToToggle(filter, activeFilters);
    const idxFromColorSet = getFilterIdxFromColorSet(key, coloringSet);
    const assignedColor =
      idxFromColorSet !== -1 && activeFilters.includes(key)
        ? filterColors[idxFromColorSet]
        : "";

    const styles = {
      color: assignedColor,
      marginLeft: `${depth * 16}px`,
    };

    return (
      <li key={key} className="filter-filter" style={{ ...styles }}>
        <Checkbox
          label={label}
          count={(counts[key] || 0).toLocaleString(language)}
          isActive={activeFilters.includes(key)}
          onClickCheckbox={(e) => {
            e.preventDefault();
            onSelectFilter(key, matchingKeys);
          }}
          color={assignedColor}
        />
        {Object.keys(children).length > 0 ? (
          <ul>
            {Object.entries(children).map((filter) =>
              createNodeComponent(filter, depth + 1)
            )}
          </ul>
        ) : null}
      </li>
    );
  }

  function renderTree(filters) {
    const aggregatedFilterPaths = aggregateFilterPaths(filters);

    return (
      <ul className="scrolled-area">
        {Object.entries(aggregatedFilterPaths).map((filter) =>
          createNodeComponent(filter, 0)
        )}
      </ul>
    );
  }

  return (
    <div>
      <div className="sticky-header">
        <h2>{title}</h2>
      </div>
      <div
        className="panel-description"
        dangerouslySetInnerHTML={{
          __html: marked(description),
        }}
      />
      {renderTree(filters)}
    </div>
  );
}

export default FilterListPanel;
