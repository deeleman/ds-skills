---
status: accepted
---

# Primitive components live in `foundations/` and `layout/` folders

`/ds-components` used to install its five primitives as flat files in each platform folder (`components/web/Box.tsx`, with `Flex`, `Row` and `Column` together in `Flex.tsx`), next to the category folders `/ds-component-spec` writes specs into (ADR 0011). That left the layout primitives outside the Layout category, where the project's own layout components go. It also gave the primitives a layout that differed from every other component's.

The primitives now follow the same rules as every other component: one folder per component, inside a category folder.

- **`Box` and `Text` go in `foundations/`** (`components/<web|native>/foundations/Box/Box.tsx`). They are the base every component is built on, and belong to no Component Category. `foundations/` is not a Component Category, and the folder holds only these two, not the whole of the Foundations. [ADR 0018](0018-textinput-is-a-primitive.md) adds `TextInput`.
- **`Flex`, `Row` and `Column` go in `layout/`**, the Layout category folder, one file each (`layout/Row/Row.tsx`). The project's own layout components sit beside them.
- **`style.<ext>`, `index.<ext>` and `shared/` stay where they were.** The `./components` export still points at the platform `index`, so imports in apps do not change.
- **Primitives have no Component Spec.** `/ds-component-spec` leaves their folders out of its listings and refuses their names for a new spec. The two skills still never write the same path.

This supersedes the sentence in ADR 0011 about category folders sitting beside the primitives' flat files. The rest of ADR 0011 stands.

## Considered Options

- **Flat files in `foundations/` and `layout/`** (`layout/Row.tsx`). Rejected: a spec or a test written later for a component would have no folder to go in, unlike every other component.
- **Keep `Flex`, `Row` and `Column` in one file.** Rejected: one folder per component needs one file per component, and Row and Column are short enough to stand alone on top of Flex.
- **A `primitives/` folder for all five.** Rejected: the layout primitives belong with the Layout category, and `foundations/` matches how the kit names its base layer.
