import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { LANGUAGES } from '../../utils/constants';

export default function LanguageSelector({ value, onChange, disabled }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = LANGUAGES.find((l) => l.id === value);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function select(id) {
    onChange(id);
    setOpen(false);
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => !disabled && setOpen((v) => !v)}
        disabled={disabled}
        className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-bg-tertiary border border-slate-600
                   text-sm text-slate-200 hover:border-slate-500 hover:bg-slate-700
                   transition-all disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none
                   focus:ring-2 focus:ring-accent/50 min-w-[140px]"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select programming language"
      >
        <span className="text-base leading-none">{current?.icon}</span>
        <span className="flex-1 text-left font-medium">{current?.label}</span>
        <span className="text-xs text-muted">{current?.version}</span>
        <ChevronDown
          size={13}
          className={`text-muted transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          className="absolute top-full left-0 mt-1 w-52 bg-bg-secondary border border-bg-tertiary
                     rounded-lg shadow-xl shadow-black/40 z-50 overflow-hidden py-1"
          role="listbox"
        >
          {LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              onClick={() => select(lang.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-colors
                ${lang.id === value
                  ? 'bg-accent/10 text-accent-light'
                  : 'text-slate-300 hover:bg-bg-tertiary hover:text-white'
                }`}
              role="option"
              aria-selected={lang.id === value}
            >
              <span className="text-base">{lang.icon}</span>
              <div className="flex-1 text-left">
                <div className="font-medium">{lang.label}</div>
                <div className="text-xs text-muted">{lang.version}</div>
              </div>
              {lang.id === value && <Check size={13} className="text-accent" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
