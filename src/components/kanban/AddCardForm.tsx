'use client';

import { useState, useRef } from 'react';
import { ColumnId, Priority, Attachment } from '@/lib/types';
import { PRIORITY_CONFIG, ACCEPTED_FILE_TYPES, MAX_FILE_SIZE } from '@/lib/constants';
import { generateId, fileToBase64, formatFileSize, getFileIcon } from '@/lib/utils';

interface AddCardFormProps {
  columnId: ColumnId;
  onAdd: (columnId: ColumnId, title: string, priority: Priority, attachments: Attachment[]) => void;
}

const PRIORITY_OPTIONS: Priority[] = ['none', 'low', 'medium', 'high', 'urgent'];

export default function AddCardForm({ columnId, onAdd }: AddCardFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('none');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function reset() {
    setTitle('');
    setPriority('none');
    setAttachments([]);
    setIsOpen(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = title.trim();
    if (!text) return;
    onAdd(columnId, text, priority, attachments);
    reset();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') reset();
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      alert(`File too large. Max size is ${formatFileSize(MAX_FILE_SIZE)}.`);
      e.target.value = '';
      return;
    }
    const data = await fileToBase64(file);
    const attachment: Attachment = {
      id: generateId(),
      name: file.name,
      type: file.type || file.name.split('.').pop() || '',
      size: file.size,
      data,
      addedAt: Date.now(),
    };
    setAttachments((prev) => [...prev, attachment]);
    e.target.value = '';
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full text-left text-[12px] px-2 py-1.5 rounded transition-colors duration-150 cursor-pointer"
        style={{ color: 'var(--color-text-tertiary)' }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = 'var(--color-amber)';
          e.currentTarget.style.background = 'var(--color-amber-glow)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = 'var(--color-text-tertiary)';
          e.currentTarget.style.background = 'transparent';
        }}
      >
        + Add card
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 animate-fade-in">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={handleKeyDown}
        autoFocus
        placeholder="Card title..."
        className="input-field"
      />

      {/* Priority pills + attach button */}
      <div className="flex gap-1 flex-wrap items-center">
        {PRIORITY_OPTIONS.map((p) => {
          const cfg = PRIORITY_CONFIG[p];
          const isActive = priority === p;
          return (
            <button
              key={p}
              type="button"
              onClick={() => setPriority(p)}
              className="px-2 py-0.5 text-[10px] rounded-full transition-all duration-150 cursor-pointer"
              style={{
                color: isActive ? cfg.color : 'var(--color-text-tertiary)',
                background: isActive
                  ? `color-mix(in srgb, ${cfg.color} 12%, transparent)`
                  : 'transparent',
                border: `1px solid ${
                  isActive
                    ? `color-mix(in srgb, ${cfg.color} 30%, transparent)`
                    : 'var(--color-border)'
                }`,
              }}
            >
              {cfg.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="px-1.5 py-0.5 text-[12px] rounded-full transition-all duration-150 cursor-pointer"
          style={{
            color: 'var(--color-text-tertiary)',
            border: '1px solid var(--color-border)',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-amber)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-text-tertiary)')}
          title="Attach file"
        >
          📎
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_FILE_TYPES}
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Selected file chips */}
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {attachments.map((att) => (
            <span key={att.id} className="attachment-chip">
              {getFileIcon(att.name)} {att.name}
              <button
                type="button"
                onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                className="ml-0.5 cursor-pointer"
                style={{ color: 'var(--color-text-tertiary)' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-danger)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-text-tertiary)')}
              >
                ✕
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider rounded transition-colors duration-150 cursor-pointer"
          style={{
            background: 'var(--color-amber)',
            color: 'var(--color-surface-0)',
          }}
        >
          Add
        </button>
        <button
          type="button"
          onClick={reset}
          className="px-3 py-1 text-[11px] transition-colors duration-150 cursor-pointer"
          style={{ color: 'var(--color-text-tertiary)' }}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
