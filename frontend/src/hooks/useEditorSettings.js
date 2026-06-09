import { useState, useCallback } from 'react';
import { lsGet, lsSet } from '../utils/storage';
import { DEFAULT_FONT_SIZE } from '../utils/constants';

export function useEditorSettings() {
  const [fontSize, setFontSizeState]   = useState(() => lsGet('fontSize', DEFAULT_FONT_SIZE));
  const [wordWrap, setWordWrapState]   = useState(() => lsGet('wordWrap', false));
  const [theme, setThemeState]         = useState(() => lsGet('theme', 'dark'));
  const [showMinimap, setMinimapState] = useState(() => lsGet('minimap', false));

  const setFontSize = useCallback((size) => {
    const clamped = Math.min(24, Math.max(10, size));
    setFontSizeState(clamped);
    lsSet('fontSize', clamped);
  }, []);

  const setWordWrap = useCallback((val) => {
    setWordWrapState(val);
    lsSet('wordWrap', val);
  }, []);

  const setTheme = useCallback((val) => {
    setThemeState(val);
    lsSet('theme', val);
  }, []);

  const setMinimap = useCallback((val) => {
    setMinimapState(val);
    lsSet('minimap', val);
  }, []);

  return {
    fontSize, setFontSize,
    wordWrap, setWordWrap,
    theme, setTheme,
    showMinimap, setMinimap,
  };
}
