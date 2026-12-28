# Interface patterns

Every part of the interface uses one of these patterns. Use an existing one before adding another.

| Pattern | Use it for | Where it lives |
| --- | --- | --- |
| Icon button | One action in the toolbar or on the map | `ToolbarButton.jsx`, `@mixin icon-control` |
| Header bar | The title and the close button of a panel, card or dialog | `@mixin header-bar`, `.side-menu-burg` |
| Row | Something that opens or downloads: a name, a detail, an icon | `@mixin row-control` |
| Main button | The one next step in a dialog | `@mixin primary-control` |
| Dialog | Text to read before going back to the map | `Popup.jsx` |
| Event list | More than one selected event: one line each, one open at a time | `Card.jsx` |
| Active filters | What is filtered now, with its colour, and how to undo it | `ActiveFilters.jsx` |

## Sizes

- Space, line height and controls are multiples of 4. Buttons are 40px, with 2px more on every side for fingers.
- Text is 12, 14, 16 or 20px.
- Corners nest: the outer corner is the inner corner plus the space between them. Buttons 8px in a panel of 12px, posts 12px in a card of 20px.

## Behaviour

- On low screens, such as a phone held sideways, the map comes first: a slim timeline that carries the count and dates, and events beside the map (`lowscreen.scss`).
- Escape closes one thing at a time: a dialog, then a panel, then the selected events.
- Posts only load for the event that is open.
- Text has a contrast of at least 7:1 in every theme.
- Motion is off for people who ask their system for less of it.
