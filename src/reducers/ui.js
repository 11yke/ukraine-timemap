import initial from "../store/initial";

import { SET_THEME, TOGGLE_TILE_OVERLAY } from "../actions";

function ui(uiState = initial.ui, action) {
  switch (action.type) {
    case SET_THEME:
      return { ...uiState, theme: action.theme };
    case TOGGLE_TILE_OVERLAY:
      return {
        ...uiState,
        tiles: {
          ...uiState.tiles,
          current:
            uiState.tiles.current === uiState.tiles.satellite
              ? uiState.tiles.default
              : uiState.tiles.satellite,
        },
      };
    default:
      return uiState;
  }
}

export default ui;
