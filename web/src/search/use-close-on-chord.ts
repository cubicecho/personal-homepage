import { useEffect, useRef } from 'react';
import { type Chord, matchesChord } from '@/components/ui/hotkey';

/**
 * Closes an open dialog when the chord that opened it is pressed again, so the chord toggles it.
 *
 * @param chord - The chord that opens the dialog.
 * @param isOpen - Whether the dialog is open; nothing is listened for while it is not.
 * @param close - Closes it.
 *
 * @remarks
 * `useHotkey` leaves a key pressed inside an open dialog to the dialog, which is right for opening
 * one but means it can't close one. This listens only while the dialog is open, and only for its chord.
 */
export function useCloseOnChord(chord: Chord, isOpen: boolean, close: () => void): void {
  const latestClose = useRef(close);
  useEffect(() => {
    latestClose.current = close;
  });
  useEffect(() => {
    if (isOpen === false) {
      return;
    }
    /**
     * Closes the dialog on its chord.
     *
     * @param event - A key press anywhere in the page.
     */
    const onKeyDown = (event: KeyboardEvent): void => {
      const isChord = event.defaultPrevented === false && matchesChord(event, chord);
      if (isChord) {
        event.preventDefault();
        latestClose.current();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [chord, isOpen]);
}
