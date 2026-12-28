// The props of the Primitive Components, for the tables on the Components pages.
// shared/test/component-docs.test.mjs checks them against the components' own types.

export interface PropDoc {
  name: string;
  /** What it accepts. `code` spans are rendered. */
  accepts: string;
  default?: string;
  description: string;
  /** Set when React Native has no such prop. */
  webOnly?: true;
}

export interface PropTable {
  title: string;
  props: PropDoc[];
}

export const propTableIds = ['box', 'text', 'flex', 'rowColumn', 'surface', 'size', 'spacing'] as const;
export type PropTableId = (typeof propTableIds)[number];

const side = (name: string, where: string): PropDoc => ({ name, accepts: 'Space token', description: where });

export const propTables: Record<PropTableId, PropTable> = {
  box: {
    title: 'Element and states',
    props: [
      { name: 'as', accepts: 'An element name, or a component that accepts `style`', default: '`div`', description: 'The element to render. Its own attributes become props, and are type-checked.', webOnly: true },
      { name: 'states', accepts: 'An object of token styles per state', description: 'Styles for `hover`, `open`, `selected`, `focusVisible`, `pressed` and `disabled`. Needs `states.css`.', webOnly: true },
    ],
  },
  text: {
    title: 'Text',
    props: [
      { name: 'as', accepts: 'An element name', default: '`span`', description: 'The element to render, such as `p`, `h1` or `label`.', webOnly: true },
      { name: 'variant', accepts: 'Text Variant, such as `titleMd`', default: '`bodyMd`', description: 'Font family, size, weight, line height and letter spacing, all at once.' },
      { name: 'color', accepts: 'Text colour token, such as `secondary`, or `link` and `linkPressed`', default: '`primary`', description: 'The text colour.' },
      { name: 'align', accepts: '`start`, `center`, `end`', description: 'Text alignment.' },
      { name: 'truncate', accepts: 'Boolean', default: '`false`', description: 'Cuts the text to one line, ending in an ellipsis.' },
      { name: 'underline', accepts: 'Boolean', description: 'Adds or removes the underline. Left out, the element keeps the one your CSS gives it.' },
      { name: 'states', accepts: 'An object of `color` and `underline` per state', description: 'Text styles for the same states as `Box`, following the link, button or `Box` it sits in. Needs `states.css`.', webOnly: true },
    ],
  },
  flex: {
    title: 'Layout',
    props: [
      { name: 'direction', accepts: '`row`, `column`, `rowReverse`, `columnReverse`', default: '`row`', description: 'Which way the children run. `Flex` only: `Row` and `Column` fix it.' },
      { name: 'align', accepts: '`start`, `center`, `end`, `stretch`, `baseline`', description: 'Position across the direction. Vertical in a `Row`, horizontal in a `Column`.' },
      { name: 'justify', accepts: '`start`, `center`, `end`, `between`, `around`, `evenly`', description: 'Distribution along the direction.' },
      { name: 'wrap', accepts: 'Boolean', default: '`false`', description: 'Lets children move to a new line when they run out of space.' },
      { name: 'inline', accepts: 'Boolean', default: '`false`', description: 'Renders `inline-flex`, so the element is only as wide as its content.', webOnly: true },
      { name: 'gap', accepts: 'Space token, such as `md`', description: 'Space between children.' },
    ],
  },
  rowColumn: {
    title: 'Row and Column only',
    props: [{ name: 'reverse', accepts: 'Boolean', default: '`false`', description: 'Runs the children the other way.' }],
  },
  surface: {
    title: 'Surface',
    props: [
      { name: 'bg', accepts: 'Background token, such as `raised`', description: 'Background colour.' },
      { name: 'radius', accepts: 'Radius token, such as `md`', description: 'Corner radius.' },
      { name: 'elevation', accepts: 'Elevation token, such as `raised`', description: 'Shadow.' },
      { name: 'borderColor', accepts: 'Border colour token, such as `neutralStrong`', default: '`neutralDefault`, once `borderWidth` is set', description: 'Border colour. Draws a border on its own.' },
      { name: 'borderWidth', accepts: 'Border width token, such as `hairline`', default: '`thin`, once `borderColor` is set', description: 'Border width. Draws a border on its own.' },
      { name: 'borderSide', accepts: '`all`, `top`, `right`, `bottom`, `left`, `x`, `y`', default: '`all`', description: 'Which sides get the border.' },
    ],
  },
  size: {
    title: 'Size',
    props: [
      ...['width', 'height', 'minWidth', 'maxWidth', 'minHeight', 'maxHeight'].map((name) => ({
        name,
        accepts: 'Size token, such as `controlMd`, or `full`',
        description: name === 'width' || name === 'height' ? `Fixed ${name}. \`full\` is 100% of the parent.` : `${name.startsWith('min') ? 'Smallest' : 'Largest'} ${name.slice(3).toLowerCase()} allowed.`,
      })),
      { name: 'grow', accepts: 'Boolean', default: '`false`', description: 'Fills the free space in a flex parent.' },
      { name: 'shrink', accepts: 'Boolean', default: '`true` on the web', description: 'Set `false` to keep this size when a flex parent runs out of space. React Native already behaves this way.' },
    ],
  },
  spacing: {
    title: 'Spacing',
    props: [
      side('padding', 'Inside, on every side.'),
      side('paddingX', 'Inside, left and right.'),
      side('paddingY', 'Inside, top and bottom.'),
      ...['Top', 'Right', 'Bottom', 'Left'].map((s) => side(`padding${s}`, `Inside, ${s.toLowerCase()} only.`)),
      side('margin', 'Outside, on every side.'),
      side('marginX', 'Outside, left and right.'),
      side('marginY', 'Outside, top and bottom.'),
      ...['Top', 'Right', 'Bottom', 'Left'].map((s) => side(`margin${s}`, `Outside, ${s.toLowerCase()} only.`)),
    ],
  },
};
