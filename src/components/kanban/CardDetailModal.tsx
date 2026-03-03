'use client';

import { useEffect, useRef, useState } from 'react';
import { KanbanCard as KanbanCardType, ColumnId, Attachment, Priority } from '@/lib/types';
import { PRIORITY_CONFIG, ACCEPTED_FILE_TYPES, MAX_FILE_SIZE } from '@/lib/constants';
import {
  relativeTime,
  generateId,
  fileToBase64,
  formatFileSize,
  getFileIcon,
  downloadAttachment,
  formatDueDate,
  getDueDateColor,
  toDateInputValue,
} from '@/lib/utils';

const PRIORITY_OPTIONS: Priority[] = ['none', 'low', 'medium', 'high', 'urgent'];

interface CardDetailModalProps {
  card: KanbanCardType;
  columnId: ColumnId;
  onClose: () => void;
  onUpdateCard: (columnId: ColumnId, cardId: string, updates: Partial<KanbanCardType>) => void;
  onAddAttachment: (columnId: ColumnId, cardId: string, attachment: Attachment) => void;
  onRemoveAttachment: (columnId: ColumnId, cardId: string, attachmentId: string) => void;
}

export default function CardDetailModal({
  card,
  columnId,
  onClose,
  onUpdateCard,
  onAddAttachment,
  onRemoveAttachment,
}: CardDetailModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description || '');
  const [isEditingTitle, setIsEditingTitle] = useState(false);

  // Sync with fresh card data
  useEffect(() => {
    setTitle(card.title);
    setDescription(card.description || '');
  }, [card.title, card.description]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (isEditingTitle) {
          setIsEditingTitle(false);
          return;
        }
        onClose();
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, isEditingTitle]);

  function handleTitleBlur() {
    setIsEditingTitle(false);
    const trimmed = title.trim();
    if (trimmed && trimmed !== card.title) {
      onUpdateCard(columnId, card.id, { title: trimmed });
    } else {
      setTitle(card.title);
    }
  }

  function handleTitleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') {
      e.preventDefault();
      (e.target as HTMLElement).blur();
    }
  }

  function handleDescriptionBlur() {
    const trimmed = description.trim();
    if (trimmed !== (card.description || '')) {
      onUpdateCard(columnId, card.id, { description: trimmed || undefined });
    }
  }

  function handlePriorityChange(p: Priority) {
    onUpdateCard(columnId, card.id, { priority: p });
  }

  function handleDueDateChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    if (val) {
      onUpdateCard(columnId, card.id, { dueDate: new Date(val + 'T00:00:00').getTime() });
    } else {
      onUpdateCard(columnId, card.id, { dueDate: undefined });
    }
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
    onAddAttachment(columnId, card.id, attachment);
    e.target.value = '';
  }

  const currentPriority = card.priority || 'none';
  const attachments = card.attachments || [];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="p-5">
          {/* Header — editable title */}
          <div className="flex items-start justify-between gap-3 mb-1">
            {isEditingTitle ? (
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={handleTitleBlur}
                onKeyDown={handleTitleKeyDown}
                autoFocus
                className="text-[15px] font-semibold leading-snug flex-1 font-[family-name:var(--font-display)] bg-transparent outline-none"
                style={{
                  color: 'var(--color-text-primary)',
                  borderBottom: '1px solid var(--color-amber)',
                  paddingBottom: '2px',
                }}
              />
            ) : (
              <h3
                onClick={() => setIsEditingTitle(true)}
                className="text-[15px] font-semibold leading-snug flex-1 font-[family-name:var(--font-display)] cursor-text rounded px-1 -mx-1 transition-colors duration-150"
                style={{ color: 'var(--color-text-primary)' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface-3)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                {card.title}
              </h3>
            )}
            <button
              onClick={onClose}
              className="text-[13px] px-1.5 cursor-pointer flex-shrink-0"
              style={{ color: 'var(--color-text-tertiary)' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-text-primary)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-text-tertiary)')}
            >
              ✕
            </button>
          </div>

          {/* Created timestamp */}
          <span
            className="text-[10px] tabular-nums"
            style={{ color: 'var(--color-text-tertiary)' }}
          >
            {relativeTime(card.createdAt)}
          </span>

          {/* Description — editable textarea */}
          <div className="mt-4">
            <label
              className="text-[11px] uppercase tracking-wider font-semibold block mb-1.5"
              style={{ color: 'var(--color-text-tertiary)' }}
            >
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={handleDescriptionBlur}
              placeholder="Add a description..."
              rows={3}
              className="notes-textarea text-[12px]"
              style={{ minHeight: '60px' }}
            />
          </div>

          {/* Priority changer */}
          <div
            className="mt-4 pt-4"
            style={{ borderTop: '1px solid var(--color-border)' }}
          >
            <label
              className="text-[11px] uppercase tracking-wider font-semibold block mb-2"
              style={{ color: 'var(--color-text-tertiary)' }}
            >
              Priority
            </label>
            <div className="flex gap-1 flex-wrap">
              {PRIORITY_OPTIONS.map((p) => {
                const cfg = PRIORITY_CONFIG[p];
                const isActive = currentPriority === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handlePriorityChange(p)}
                    className="px-2.5 py-1 text-[10px] rounded-full transition-all duration-150 cursor-pointer"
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
            </div>
          </div>

          {/* Due date */}
          <div
            className="mt-4 pt-4"
            style={{ borderTop: '1px solid var(--color-border)' }}
          >
            <label
              className="text-[11px] uppercase tracking-wider font-semibold block mb-2"
              style={{ color: 'var(--color-text-tertiary)' }}
            >
              Due Date
            </label>
            <div className="flex items-center gap-3">
              <input
                type="date"
                value={card.dueDate ? toDateInputValue(card.dueDate) : ''}
                onChange={handleDueDateChange}
                className="input-field text-[12px] w-auto"
                style={{ colorScheme: 'dark' }}
              />
              {card.dueDate && (
                <span
                  className="text-[11px] font-[family-name:var(--font-mono)]"
                  style={{ color: getDueDateColor(card.dueDate) }}
                >
                  {formatDueDate(card.dueDate)}
                </span>
              )}
              {card.dueDate && (
                <button
                  onClick={() => onUpdateCard(columnId, card.id, { dueDate: undefined })}
                  className="text-[10px] cursor-pointer transition-colors duration-150"
                  style={{ color: 'var(--color-text-tertiary)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-danger)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-text-tertiary)')}
                  title="Clear due date"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Attachments section */}
          <div
            className="mt-4 pt-4"
            style={{ borderTop: '1px solid var(--color-border)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <span
                className="text-[11px] uppercase tracking-wider font-semibold"
                style={{ color: 'var(--color-text-tertiary)' }}
              >
                Attachments ({attachments.length})
              </span>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-[11px] px-2 py-0.5 rounded cursor-pointer transition-colors duration-150"
                style={{
                  color: 'var(--color-amber)',
                  background: 'var(--color-amber-glow)',
                  border: '1px solid color-mix(in srgb, var(--color-amber) 20%, transparent)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'color-mix(in srgb, var(--color-amber) 12%, transparent)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'var(--color-amber-glow)';
                }}
              >
                + Attach file
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_FILE_TYPES}
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            {attachments.length === 0 ? (
              <p
                className="text-[11px] italic py-3 text-center"
                style={{ color: 'var(--color-text-tertiary)' }}
              >
                No files attached
              </p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-lg"
                    style={{
                      background: 'var(--color-surface-1)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    <span className="text-[14px] flex-shrink-0">
                      {getFileIcon(att.name)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-[12px] truncate"
                        style={{ color: 'var(--color-text-primary)' }}
                      >
                        {att.name}
                      </p>
                      <p
                        className="text-[10px]"
                        style={{ color: 'var(--color-text-tertiary)' }}
                      >
                        {formatFileSize(att.size)}
                      </p>
                    </div>
                    <button
                      onClick={() => downloadAttachment(att)}
                      className="text-[10px] px-1.5 py-0.5 rounded cursor-pointer transition-colors duration-150"
                      style={{ color: 'var(--color-text-secondary)' }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-amber)')}
                      onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
                      title="Download"
                    >
                      ↓
                    </button>
                    <button
                      onClick={() => onRemoveAttachment(columnId, card.id, att.id)}
                      className="text-[10px] px-1 cursor-pointer transition-colors duration-150"
                      style={{ color: 'var(--color-text-tertiary)' }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-danger)')}
                      onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-text-tertiary)')}
                      title="Remove"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
