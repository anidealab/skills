# Lessons: site uplift

Small things that went wrong on real uplifts, and the fix. Read before building, and add your own lines at the end.

- A sheet clipped shut until it unrolls never shows as in view, so an IntersectionObserver on it never fires and its drawing never plays. Watch its wrapper instead.
- A button that's a flex box drops the space before an inline part inside it ("Order it,A$249"); give it a small `gap`.
- In a `background` shorthand with several layers, a colour anywhere but the last layer voids the whole declaration, and a styled `<select>` falls back to the browser's grey.
- Shared row styles that make a row's link fill the row will catch any ordinary link inside a row too; a list of steps with links in them needs rows of its own.
- A reveal that waits until a part is above the bottom 12% of the screen never fires for the last thing on the page if it's shorter than that, as a footer's wordmark was on a phone. Watch the last thing against the whole screen, and check the very end of each page on a phone.
- When the hidden sample goes live, check each new template's head against the live page it replaces: the hidden homepage had no schema, since it never needed one while hidden, and the share images were still drawn in the old look.
