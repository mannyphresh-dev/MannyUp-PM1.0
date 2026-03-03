'use client';

import { useRef } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { KanbanCard as KanbanCardType, ColumnId, Attachment } from '@/lib/types';
import { COLUMN_COLORS, PRIORITY_CONFIG, ACCEPTED_FILE_TYPES, MAX_FILE_SIZE } from '@/lib/constants';
import { relativeTime, generateId, fileToBase64, formatFileSize, getFileIcon, formatDueDate, getDueDateColor } from '@/lib/utils';

interface KanbanCardProps {
  card: KanbanCardType;
  columnId: ColumnId;
  onDelete: (columnId: ColumnId, cardId: string) => void;
  onAddAttachment: (columnId: ColumnId, cardId: string, attachment: Attachment) => void;
  onCardClick: (card: KanbanCardType, columnId: ColumnId) => void;
}

export default function KanbanCard({
  card,
  columnId,
  onDelete,
  onAddAttachment,
  onCardClick,
}: KanbanCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  const accentColor = COLUMN_COLORS[columnId];
  const showPriority = card.priority && card.priority !== 'none';
  const priorityCfg = card.priority ? PRIORITY_CONFIG[card.priority] : null;
  const attachments = card.attachments || [];

  function handleCardClick() {
    if (isDragging) return;
    onCardClick(card, columnId);
  }

  async function handleQuickAttach(e: React.ChangeEvent<HTMLInputElement>) {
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

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="group card-glow card-lift cursor-grab active:cursor-grabbing animate-slide-in"
    >
      <div
        className="relative rounded-lg overflow-hidden"
        style={{
          background: 'var(--color-surface-2)',
          border: '1px solid var(--color-border)',
        }}
        onClick={handleCardClick}
      >
        {/* Left accent stripe */}
        <div
          className="absolute left-0 top-0 bottom-0 w-[3px]"
          style={{ background: accentColor, opacity: 0.7 }}
        />

        <div className="pl-3.5 pr-3 py-2.5">
          <div className="flex items-start justify-between gap-2">
            <p
              className="text-[13px] leading-snug break-words flex-1"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {card.title}
            </p>
            <div className="flex items-center gap-0.5 flex-shrink-0">
              {/* Paperclip quick-attach button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-[12px] px-1 cursor-pointer"
                style={{ color: 'var(--color-text-tertiary)' }}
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
                onChange={handleQuickAttach}
                className="hidden"
              />
              {/* Delete button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(columnId, card.id);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-[11px] px-1 cursor-pointer"
                style={{ color: 'var(--color-text-tertiary)' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-danger)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-text-tertiary)')}
              >
                ✕
              </button>
            </div>
          </div>
          {card.description && (
            <p
              className="text-[11px] mt-1.5 leading-relaxed"
              style={{ color: 'var(--color-text-tertiary)' }}
            >
              {card.description}
            </p>
          )}

          {/* Attachment chips */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {attachments.slice(0, 2).map((att) => (
                <span key={att.id} className="attachment-chip">
                  {getFileIcon(att.name)} {att.name}
                </span>
              ))}
              {attachments.length > 2 && (
                <span
                  className="text-[10px] px-1.5 py-0.5"
                  style={{ color: 'var(--color-text-tertiary)' }}
                >
                  +{attachments.length - 2} more
                </span>
              )}
            </div>
          )}

          {/* Bottom row: priority badge + due date + timestamp */}
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-1.5">
              {showPriority && priorityCfg && (
                <span
                  className="priority-badge"
                  style={{
                    color: priorityCfg.color,
                    background: `color-mix(in srgb, ${priorityCfg.color} 12%, transparent)`,
                    border: `1px solid color-mix(in srgb, ${priorityCfg.color} 20%, transparent)`,
                  }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full inline-block"
                    style={{ background: priorityCfg.color }}
                  />
                  {priorityCfg.label}
                </span>
              )}
              {card.dueDate && (
                <span
                  className="text-[10px] font-[family-name:var(--font-mono)] px-1.5 py-0.5 rounded-full"
                  style={{
                    color: getDueDateColor(card.dueDate),
                    background: `color-mix(in srgb, ${getDueDateColor(card.dueDate)} 10%, transparent)`,
                    border: `1px solid color-mix(in srgb, ${getDueDateColor(card.dueDate)} 18%, transparent)`,
                  }}
                >
                  {formatDueDate(card.dueDate)}
                </span>
              )}
            </div>
            <span
              className="text-[10px] tabular-nums"
              style={{ color: 'var(--color-text-tertiary)' }}
            >
              {relativeTime(card.createdAt)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
