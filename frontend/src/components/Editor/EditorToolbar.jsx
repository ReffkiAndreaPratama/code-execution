import React from 'react';
import {
  WrapText, Minus, Plus, AlignLeft, Maximize2, Minimize2,
  ChevronDown, Eye, EyeOff,
} from 'lucide-react';
import { LANGUAGE_MAP } from '../../utils/constants';

export default function EditorToolbar({
  language,
  code,
  fontSize,
  onFontSizeChange,
  wordWrap,
  onWordWrapToggle,
  showMinimap,
  onMinimapToggle,
  onFormat,
  isFullscreen,
  onFullscreenToggle,
}) {
  const lang = LANGUAGE_MAP[language];

  return (
    <div className="flex items-center justify-between px-3 py-1.5 bg-[#162030] border-b border-[#1E2D3D] shrink-0">
      {/* Left: file info */}
      <div className="flex items-center gap-2">
        {/* Traffic lights */}
        <div className="flex gap-1.5 mr-1">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500/60 hover:bg-red-500 transition-colors cursor-default" />
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/60 hover:bg-yellow-500 transition-colors cursor-default" />
          <span className="w-2.5 h-2.5 rounded-full bg-green-500/60 hover:bg-green-500 transition-colors cursor-default" />
        </div>
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-bg-primary/60 border border-[#1E2D3D]">
          <span className="text-sm">{lang?.icon}</span>
          <span className="text-xs text-slate-300 font-mono">{lang?.filename || 'solution'}</span>
        </div>
        <span className="text-xs text-muted hidden sm:inline">
          {code.split('\n').length} lines · {code.length} chars
        </span>
      </div>

      {/* Right: editor controls */}
      <div className="flex items-center gap-0.5">
        {/* Font size */}
        <div className="flex items-center gap-0.5 mr-1">
          <button
            onClick={() => onFontSizeChange(fontSize - 1)}
            className="p-1 rounded text-muted hover:text-white hover:bg-bg-tertiary transition-colors"
            title="Decrease font size"
          >
            <Minus size={11} />
          </button>
          <span className="text-xs text-muted w-6 text-center tabular-nums">{fontSize}</span>
          <button
            onClick={() => onFontSizeChange(fontSize + 1)}
            className="p-1 rounded text-muted hover:text-white hover:bg-bg-tertiary transition-colors"
            title="Increase font size"
          >
            <Plus size={11} />
          </button>
        </div>

        <div className="w-px h-4 bg-bg-tertiary mx-1" />

        <button
          onClick={onWordWrapToggle}
          className={`p-1.5 rounded transition-colors ${
            wordWrap ? 'text-accent bg-accent/10' : 'text-muted hover:text-white hover:bg-bg-tertiary'
          }`}
          title={`Word wrap: ${wordWrap ? 'on' : 'off'}`}
        >
          <WrapText size={13} />
        </button>

        <button
          onClick={onMinimapToggle}
          className={`p-1.5 rounded transition-colors ${
            showMinimap ? 'text-accent bg-accent/10' : 'text-muted hover:text-white hover:bg-bg-tertiary'
          }`}
          title={`Minimap: ${showMinimap ? 'on' : 'off'}`}
        >
          {showMinimap ? <Eye size={13} /> : <EyeOff size={13} />}
        </button>

        <button
          onClick={onFormat}
          className="p-1.5 rounded text-muted hover:text-white hover:bg-bg-tertiary transition-colors"
          title="Format code (Ctrl+Shift+F)"
        >
          <AlignLeft size={13} />
        </button>

        <div className="w-px h-4 bg-bg-tertiary mx-1" />

        <button
          onClick={onFullscreenToggle}
          className="p-1.5 rounded text-muted hover:text-white hover:bg-bg-tertiary transition-colors"
          title={isFullscreen ? 'Exit fullscreen (F11)' : 'Fullscreen editor (F11)'}
        >
          {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
        </button>
      </div>
    </div>
  );
}
