# Component Categories

The fixed list of Component Categories. A Component Spec belongs to exactly one, and its folder under `src/components/<web|native>/` is the category's slug. Never offer, accept or create any other category: a component that fits none of them goes in the closest one, and the report says why.

| # | Category | Slug | What belongs here | Typical components |
| --- | --- | --- | --- | --- |
| 1 | Actions | `actions` | Things the user presses to do something now. | Button, IconButton, ButtonGroup, Link, FloatingActionButton |
| 2 | Forms | `forms` | Controls that capture or change a value, and their labels and messages. | TextField, TextArea, Checkbox, Radio, Switch, Select, Combobox, Slider, DatePicker, FormField |
| 3 | Navigation | `navigation` | Moving between places or views. | Tabs, Breadcrumbs, Pagination, NavBar, Sidebar, Stepper, BottomTabBar |
| 4 | Feedback | `feedback` | The system telling the user about status or the result of an action. | Toast, Alert, Banner, ProgressBar, Spinner, Skeleton, Badge (as a status) |
| 5 | Overlays | `overlays` | Content that floats above the page and takes or shares focus. | Dialog, Sheet, Popover, Tooltip, Menu, Drawer |
| 6 | Content Display | `content-display` | Presenting static content or records. | Card, List, ListItem, Table, Tag, Chip, Avatar, Accordion, Divider, EmptyState |
| 7 | Media | `media` | Images, video, audio and icons. | Image, Icon, VideoPlayer, AudioPlayer, Carousel, Thumbnail |
| 8 | Layout | `layout` | Arranging other components; no content of their own. | Stack, Grid, Container, Spacer, ScrollArea, SplitView, AspectRatio |
| 9 | Data Visualization | `data-visualization` | Showing quantities and how they change. | Chart, Sparkline, Meter, Gauge, StatTile, Legend |

## Telling close categories apart

- **Actions or Navigation:** an Action changes something where the user is; Navigation takes them somewhere else. A Link that opens a page is Navigation when it is part of a menu or bar, and Actions when it stands alone in content.
- **Feedback or Overlays:** a Toast and a Tooltip both float. A Toast reports a result (Feedback); a Tooltip explains its anchor (Overlays).
- **Content Display or Layout:** Layout has no content or styling of its own beyond spacing. A Card has a surface and a radius, so it is Content Display.
- **Feedback or Data Visualization:** a ProgressBar shows a task's progress (Feedback); a Meter shows a quantity in a known range (Data Visualization).
- **Layout or the primitives:** `Box`, `Text`, `TextInput`, `Flex`, `Row` and `Column` come from `/ds-components` and are not specced here. `Flex`, `Row` and `Column` live in the `layout/` folder all the same, and `Box`, `Text` and `TextInput` in `foundations/`. A Layout component composes them for a recurring arrangement.
