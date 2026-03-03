'use client';

import { useState, useEffect, useRef } from 'react';

interface NotesAreaProps {
  notes: string;
  onNotesChange: (notes: string) => void;
}

export default function NotesArea({ notes, onNotesChange }: NotesAreaProps) {
  const [localValue, setLocalValue] = useState(notes);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setLocalValue(notes);
  }, [notes]);

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    setLocalValue(val);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      onNotesChange(val);
    }, 500);
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <h3
        className="text-[11px] font-bold uppercase tracking-[0.15em] font-[family-name:var(--font-display)]"
        style={{ color: 'var(--color-text-secondary)' }}
      >
        Notes
      </h3>
      <textarea
        value={localValue}
        onChange={handleChange}
        placeholder="Jot down thoughts..."
        className="notes-textarea h-48"
      />
    </div>
  );
}
