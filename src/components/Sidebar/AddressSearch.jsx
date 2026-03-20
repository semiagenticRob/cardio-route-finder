import { useState, useRef, useEffect } from 'react';
import { suggest } from '../../services/geocoding.js';
import { useRouteMapper } from '../../context/RouteMapperContext.jsx';

export function AddressSearch({ onSelect }) {
  const { startLabel, setStartLabel, setStartPoint } = useRouteMapper();
  const [query, setQuery] = useState(startLabel || '');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef(null);
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleChange(e) {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(debounceRef.current);
    if (val.length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      try {
        const results = await suggest(val);
        setSuggestions(results);
        setOpen(results.length > 0);
      } catch {
        setSuggestions([]);
      }
    }, 300);
  }

  function handleSelect(item) {
    setQuery(item.label);
    setStartLabel(item.label);
    setStartPoint(item.center);
    setSuggestions([]);
    setOpen(false);
    onSelect?.(item);
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') setOpen(false);
  }

  return (
    <div className="address-search" ref={wrapperRef}>
      <label className="input-label">Start location</label>
      <input
        type="text"
        className="text-input"
        placeholder="Search address or place..."
        value={query}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        autoComplete="off"
      />
      {open && suggestions.length > 0 && (
        <ul className="suggestions-list" role="listbox">
          {suggestions.map((s) => (
            <li
              key={s.id}
              role="option"
              className="suggestion-item"
              onMouseDown={() => handleSelect(s)}
            >
              {s.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
