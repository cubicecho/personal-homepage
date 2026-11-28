import { chordKeys, chordLabel, type KeyPress, matchesChord } from '../../../web/src/components/ui/hotkey-base.ts';
import {
  EDIT_MODE_CHORD,
  FOLD_CHORD,
  NEW_TAB_CHORD,
  SEARCH_CHORD,
  SHORTCUTS_CHORD,
} from '../../../web/src/search/hotkeys.ts';

/** Whether `mod` is ⌘. */
const MAC = true;
const LINUX = false;

/**
 * Builds a key press.
 *
 * @param key - `KeyboardEvent.key`.
 * @param [mods] - Modifiers and the physical key.
 * @returns The press.
 */
function press(key: string, mods: Partial<KeyPress> = {}): KeyPress {
  return { key, code: '', ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, ...mods };
}

// The app's chords, read by cubeui's matcher: each holds Ctrl (⌘ on a Mac) and nothing a browser needs.
describe('the app chords', () => {
  it.each<[string, KeyPress, string, boolean, boolean]>([
    ['Ctrl+K', press('k', { ctrlKey: true }), SEARCH_CHORD, LINUX, true],
    ['⌘K', press('k', { metaKey: true }), SEARCH_CHORD, MAC, true],
    ['bare K', press('k'), SEARCH_CHORD, LINUX, false],
    ['Ctrl+Shift+K', press('K', { ctrlKey: true, shiftKey: true }), SEARCH_CHORD, LINUX, false],
    ['Ctrl+Alt+K', press('k', { ctrlKey: true, altKey: true }), SEARCH_CHORD, LINUX, false],
    ['Ctrl+B', press('b', { ctrlKey: true }), FOLD_CHORD, LINUX, true],
    ['Ctrl+Shift+E', press('E', { ctrlKey: true, shiftKey: true }), EDIT_MODE_CHORD, LINUX, true],
    ['⌘⇧E', press('E', { metaKey: true, shiftKey: true }), EDIT_MODE_CHORD, MAC, true],
    ['Ctrl+E alone (the browser keeps it)', press('e', { ctrlKey: true }), EDIT_MODE_CHORD, LINUX, false],
    ['bare E', press('e'), EDIT_MODE_CHORD, LINUX, false],
    ['Ctrl+/', press('/', { ctrlKey: true }), SHORTCUTS_CHORD, LINUX, true],
    ['bare /', press('/'), SHORTCUTS_CHORD, LINUX, false],
    ['Ctrl+Enter', press('Enter', { ctrlKey: true }), NEW_TAB_CHORD, LINUX, true],
  ])('%s', (_name, event, chord, apple, expected) => {
    expect(matchesChord(event, chord, apple)).toBe(expected);
  });
});

describe('keys for this keyboard', () => {
  it('spells a chord out the way the platform writes it', () => {
    expect(chordKeys(EDIT_MODE_CHORD, LINUX)).toEqual(['Ctrl', 'Shift', 'E']);
    expect(chordKeys(EDIT_MODE_CHORD, MAC)).toEqual(['⇧', '⌘', 'E']);
    expect(chordKeys(SHORTCUTS_CHORD, MAC)).toEqual(['⌘', '/']);
    expect(chordLabel(SEARCH_CHORD, LINUX)).toBe('Ctrl K');
    expect(chordLabel(SEARCH_CHORD, MAC)).toBe('⌘K');
  });
});
