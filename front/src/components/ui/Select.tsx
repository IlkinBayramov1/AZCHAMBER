"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import "./Select.css";

export type SelectOption = string | { value: string; label: string };

type Props = {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  /** id of the trigger, so a <label htmlFor> names it */
  id?: string;
  /** Accessible name when there is no visible <label> */
  label?: string;
  /** Shown when no option is chosen */
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
};

const norm = (o: SelectOption) => (typeof o === "string" ? { value: o, label: o } : o);

/**
 * Site dropdown: a styled "select-only combobox" (WAI-ARIA pattern).
 * Keyboard: ↑ ↓ Home End to move, Enter or Space to choose, Esc to close, letters to jump.
 * A hidden native <select> keeps browser form validation working for required fields.
 */
export default function Select({ value, onChange, options, id, label, placeholder = "Choose an option", required, disabled, className = "" }: Props) {
  const uid = useId();
  const triggerId = id ?? `${uid}-trigger`;
  const listId = `${uid}-list`;
  const items = options.map(norm);
  const selected = items.findIndex((o) => o.value === value);

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(Math.max(selected, 0));
  const [up, setUp] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const show = (index = Math.max(selected, 0)) => {
    if (disabled) return;
    setActive(index);
    // Open upwards when there is not enough room below
    const box = trigger.current?.getBoundingClientRect();
    if (box) setUp(window.innerHeight - box.bottom < 300 && box.top > window.innerHeight - box.bottom);
    setOpen(true);
  };
  const hide = () => setOpen(false);
  const choose = (index: number) => {
    const o = items[index];
    if (o && o.value !== value) onChange(o.value);
    hide();
    trigger.current?.focus();
  };

  // Close on a click outside
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) hide();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Keep the highlighted option visible
  useLayoutEffect(() => {
    if (!open) return;
    const el = list.current?.children[active] as HTMLElement | undefined;
    if (el && list.current) {
      const { offsetTop, offsetHeight } = el;
      const l = list.current;
      if (offsetTop < l.scrollTop) l.scrollTop = offsetTop;
      else if (offsetTop + offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = offsetTop + offsetHeight - l.clientHeight;
    }
  }, [open, active]);

  const jumpTo = (key: string) => {
    const now = Date.now();
    typed.current.text = now - typed.current.at > 700 ? key : typed.current.text + key;
    typed.current.at = now;
    const text = typed.current.text.toLowerCase();
    const start = open ? active + 1 : selected + 1;
    const order = [...items.slice(start), ...items.slice(0, start)];
    const hit = order.find((o) => o.label.toLowerCase().startsWith(text)) ?? order.find((o) => o.label.toLowerCase().startsWith(text[0]));
    if (!hit) return;
    const index = items.indexOf(hit);
    if (open) setActive(index);
    else if (hit.value !== value) onChange(hit.value);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = items.length - 1;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        show(e.key === "ArrowUp" && selected < 0 ? last : Math.max(selected, 0));
      } else if (e.key.length === 1 && /\S/.test(e.key)) {
        jumpTo(e.key);
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown": e.preventDefault(); setActive((a) => Math.min(a + 1, last)); break;
      case "ArrowUp": e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); break;
      case "Home": case "PageUp": e.preventDefault(); setActive(0); break;
      case "End": case "PageDown": e.preventDefault(); setActive(last); break;
      case "Enter": case " ": e.preventDefault(); choose(active); break;
      case "Escape": e.preventDefault(); hide(); break;
      case "Tab": hide(); break;
      default:
        if (e.key.length === 1 && /\S/.test(e.key)) jumpTo(e.key);
    }
  };

  const shown = selected >= 0 ? items[selected].label : placeholder;

  return (
    <div ref={root} className={`select ${open ? "is-open" : ""} ${up ? "is-up" : ""} ${className}`}>
      <button
        ref={trigger}
        id={triggerId}
        type="button"
        role="combobox"
        className={`input select__trigger ${selected < 0 ? "is-placeholder" : ""}`}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${uid}-opt-${active}` : undefined}
        aria-required={required || undefined}
        disabled={disabled}
        onClick={() => (open ? hide() : show())}
        onKeyDown={onKeyDown}
      >
        <span className="select__value">{shown}</span>
        <svg className="select__chevron" width="12" height="8" viewBox="0 0 12 8" aria-hidden="true">
          <path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <ul ref={list} id={listId} role="listbox" className="select__list" aria-labelledby={label ? undefined : triggerId} aria-label={label} hidden={!open}>
        {items.map((o, i) => (
          <li
            key={o.value}
            id={`${uid}-opt-${i}`}
            role="option"
            aria-selected={i === selected}
            className={`select__option ${i === active ? "is-active" : ""}`}
            onPointerMove={() => setActive(i)}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => choose(i)}
          >
            <span>{o.label}</span>
            {i === selected && (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M2.5 7.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </li>
        ))}
      </ul>

      {required && (
        // Lets the browser block an empty required choice; focus goes back to the visible trigger
        <select
          className="select__native"
          tabIndex={-1}
          aria-hidden="true"
          required
          value={value}
          onChange={() => {}}
          onFocus={() => trigger.current?.focus()}
        >
          <option value="" />
          {items.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )}
    </div>
  );
}
