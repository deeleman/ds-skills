# Accessibility patterns

The only patterns and roles a Component Spec may use. Each row is a pattern from the [WAI-ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/patterns/) (APG), with its roles, the states and properties it relies on, its core keys, and how it maps to React Native's `role` prop.

Rules:

- Pick the pattern from this table and link its APG page in the spec. Never name a role, state or pattern this file does not list.
- A component with no matching pattern (a Card, a Stack) uses native semantics only: say so, and give its landmark or heading structure instead of a role.
- **Web** specs use the roles and `aria-*` attributes as written. Prefer the native element when it carries the role (`<button>`, `<a href>`, `<input type="checkbox">`, `<dialog>`) and say so.
- **React Native** specs use the `role` column, plus the RN states listed below. When the column says **none**, write "No React Native role: <what to do instead>" in the spec. Never substitute a role that only looks close.
- APG patterns describe keyboard behaviour. On React Native, keep the keys for hardware keyboards where the row says so, and describe the screen reader gestures instead.

| Pattern | APG page | Roles | Key states and properties | Core keys | React Native `role` |
| --- | --- | --- | --- | --- | --- |
| Accordion | [accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) | `button` in a heading, `region` | `aria-expanded`, `aria-controls` | Enter/Space toggle; optional arrows, Home/End between headers | `button` on each header, with `aria-expanded` |
| Alert | [alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) | `alert` | (implicit `aria-live="assertive"`) | none; never moves focus | `alert` (announced on Android with `aria-live`; post with `AccessibilityInfo.announceForAccessibility` on iOS) |
| Alert and Message Dialogs | [alertdialog](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/) | `alertdialog` | `aria-modal`, `aria-labelledby`, `aria-describedby` | Tab trapped; Esc closes | none: `Modal` with `aria-modal` on its root view and focus sent to the message |
| Breadcrumb | [breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/) | `navigation` landmark, links | `aria-label`, `aria-current="page"` | Tab between links | none: a row of `link` or `button` items, the current one with `aria-disabled` and a label saying it is current |
| Button | [button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) | `button` | `aria-pressed` (toggle), `aria-expanded` (menu), `aria-disabled` | Enter, Space | `button`, with `aria-disabled`, and `aria-checked` for a toggle |
| Carousel | [carousel](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) | `region` (`aria-roledescription="carousel"`), `group` per slide, `tablist` when picked by tabs | `aria-live` (off while rotating), `aria-label` | Tab; rotation stops on focus | none: a horizontal list (`list`/`listitem`) with explicit previous and next `button`s |
| Checkbox | [checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/) | `checkbox` | `aria-checked` (true, false, mixed) | Space | `checkbox`, with `aria-checked` |
| Combobox | [combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) | `combobox`, `listbox`, `option` | `aria-expanded`, `aria-controls`, `aria-activedescendant`, `aria-autocomplete` | Down opens; arrows move; Enter selects; Esc closes | `combobox`; options as `menuitem` or `button` in a `list` |
| Dialog (Modal) | [dialog-modal](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | `dialog` | `aria-modal`, `aria-labelledby`, `aria-describedby` | Tab trapped; Esc closes; focus returns to the trigger | none: `Modal` with `aria-modal` on its root view, the title as `heading`, focus sent to it on open |
| Disclosure | [disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) | `button` | `aria-expanded`, `aria-controls` | Enter, Space | `button`, with `aria-expanded` |
| Feed | [feed](https://www.w3.org/WAI/ARIA/apg/patterns/feed/) | `feed`, `article` | `aria-busy`, `aria-setsize`, `aria-posinset` | Page Down/Up between articles | none: `list` with `listitem`s and `aria-busy` while loading |
| Grid | [grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) | `grid`, `row`, `gridcell` | `aria-rowcount`, `aria-colcount`, `aria-selected` | Arrows move between cells; Home/End | `grid` on the list (`FlatList`/`ScrollView`) |
| Landmarks | [landmarks](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/) | `banner`, `navigation`, `main`, `complementary`, `contentinfo`, `region`, `search`, `form` | `aria-label` when a landmark repeats | none | none: headings (`heading`) give screen reader users the structure |
| Link | [link](https://www.w3.org/WAI/ARIA/apg/patterns/link/) | `link` | (native `<a href>`) | Enter | `link` for external URLs; `button` for in-app navigation |
| Listbox | [listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) | `listbox`, `option` | `aria-selected`, `aria-multiselectable`, `aria-activedescendant` | Arrows; Home/End; type-ahead; Space toggles in multi-select | none: `list` with items as `button` or `checkbox`, with `aria-selected` or `aria-checked` |
| Menu and Menubar | [menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/) | `menu`, `menubar`, `menuitem`, `menuitemcheckbox`, `menuitemradio` | `aria-checked`, `aria-haspopup`, `aria-expanded` | Arrows; Enter/Space activate; Esc closes; type-ahead | `menu`, `menubar`, `menuitem` (checked items add `aria-checked`) |
| Menu Button | [menu-button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) | `button` + `menu` | `aria-haspopup`, `aria-expanded`, `aria-controls` | Enter/Space/Down open and focus the first item | `button` with `aria-expanded`, opening a `menu` |
| Meter | [meter](https://www.w3.org/WAI/ARIA/apg/patterns/meter/) | `meter` | `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-valuetext` | none | none: `progressbar` is not a substitute; give the view an `aria-label` that states the value ("Storage, 62 of 100 GB") |
| Radio Group | [radio](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) | `radiogroup`, `radio` | `aria-checked` | Tab into the group; arrows move and select | `radiogroup`, `radio`, with `aria-checked` |
| Slider | [slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) | `slider` | `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-valuetext`, `aria-orientation` | Arrows step; Page Up/Down; Home/End | `slider`, with `aria-value*` and `onAccessibilityAction` for increment and decrement |
| Slider (Multi-Thumb) | [slider-multithumb](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/) | `slider` per thumb | as Slider, per thumb | as Slider, per thumb | `slider` per thumb |
| Spinbutton | [spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/) | `spinbutton` | `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-valuetext` | Up/Down step; Page Up/Down; Home/End | `spinbutton`, with `aria-value*` and increment and decrement actions |
| Switch | [switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/) | `switch` | `aria-checked` | Space (Enter optional) | `switch`, with `aria-checked` |
| Table | [table](https://www.w3.org/WAI/ARIA/apg/patterns/table/) | `table`, `row`, `columnheader`, `rowheader`, `cell` | `aria-sort`, `aria-rowcount` | none (not interactive) | none: rows as `list`/`listitem`, each cell's label naming its column |
| Tabs | [tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) | `tablist`, `tab`, `tabpanel` | `aria-selected`, `aria-controls`, `aria-labelledby`, `aria-orientation` | Arrows move between tabs; Home/End; Tab into the panel | `tablist`, `tab`, with `aria-selected`; the panel has no role |
| Toolbar | [toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) | `toolbar` | `aria-label`, `aria-orientation` | Tab into it once; arrows between controls | `toolbar` |
| Tooltip | [tooltip](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) | `tooltip` | `aria-describedby` on the trigger | Esc dismisses; shows on focus and hover | none: put the text in the trigger's `accessibilityHint`, and show it on long press |
| Tree View | [treeview](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/) | `tree`, `treeitem`, `group` | `aria-expanded`, `aria-selected`, `aria-level` | Arrows move and expand; Home/End; type-ahead | none: nested `list`s with `button` rows and `aria-expanded` |
| Treegrid | [treegrid](https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/) | `treegrid`, `row`, `gridcell` | `aria-expanded`, `aria-level`, `aria-selected` | as Grid, plus Left/Right collapse and expand rows | none: as Tree View |
| Window Splitter | [windowsplitter](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/) | `separator` (focusable) | `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-controls` | Arrows move; Enter collapses and restores | none: web only; leave it out of React Native specs |

## Live regions and status

Status messages that do not take focus (a Toast, a saved indicator) use `role="status"` (polite) or `role="alert"` (assertive) on web. On React Native, use `aria-live="polite"` or `"assertive"` (Android) and `AccessibilityInfo.announceForAccessibility` (iOS). `status` is not a React Native role.

## React Native states and properties

Use only these on React Native: `aria-label`, `aria-labelledby` (Android), `aria-hidden`, `aria-busy`, `aria-checked`, `aria-disabled`, `aria-expanded`, `aria-selected`, `aria-modal` (iOS), `aria-live` (Android), `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext`, plus `accessibilityHint`, `accessibilityActions` with `onAccessibilityAction`, and `importantForAccessibility` (Android).

The full React Native `role` list is: `alert`, `button`, `checkbox`, `combobox`, `grid`, `heading`, `img`, `link`, `list`, `listitem`, `menu`, `menubar`, `menuitem`, `none`, `presentation`, `progressbar`, `radio`, `radiogroup`, `scrollbar`, `searchbox`, `slider`, `spinbutton`, `summary`, `switch`, `tab`, `tablist`, `timer`, `toolbar`.

## Motion

Every animated component says how it honours reduced motion: `prefers-reduced-motion` on web, `AccessibilityInfo.isReduceMotionEnabled()` on React Native. Reduced motion swaps movement for a fade or an instant change; it never removes the state change itself.
