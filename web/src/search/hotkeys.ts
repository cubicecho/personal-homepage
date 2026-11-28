// The app's keyboard shortcuts, in one place. Listening, the typing check and the labels are cubeui's
// `@/components/ui/hotkey`; what is kept here is which chord does what. Every shortcut holds Ctrl, or ⌘ on
// a Mac (`mod`): no bare key starts one.

import type { Chord } from '../components/ui/hotkey-base.ts';

/** Ctrl/⌘+K: the search launcher. */
export const SEARCH_CHORD: Chord = 'mod+k';
/** Ctrl/⌘+B: fold the sidebar. */
export const FOLD_CHORD: Chord = 'mod+b';
/** Ctrl/⌘+Shift+E: edit mode. Shift keeps the browser's own Ctrl+E (the address bar) working. */
export const EDIT_MODE_CHORD: Chord = 'mod+shift+e';
/** Ctrl/⌘+/: the keyboard shortcuts dialog. */
export const SHORTCUTS_CHORD: Chord = 'mod+/';
/** Ctrl/⌘+Enter in the launcher: open the highlighted result in a new tab. */
export const NEW_TAB_CHORD: Chord = 'mod+Enter';
