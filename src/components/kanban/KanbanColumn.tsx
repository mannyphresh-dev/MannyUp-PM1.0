'use client';

import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { KanbanColumn as KanbanColumnType, KanbanCard as KanbanCardType, ColumnId, Priority, Attachment } from '@/lib/types';
import { COLUMN_COLORS } from '@/lib/constants';
import KanbanCard from './KanbanCard';
import AddCardForm from './AddCardForm';

interface KanbanColumnProps {
  column: KanbanColumnType;
  onAddCard: (columnId: ColumnId, title: string, priority: Priority, attachments: Attachment[]) => void;
  onDeleteCard: (columnId: ColumnId, cardId: string) => void;
  onAddAttachment: (columnId: ColumnId, cardId: string, attachment: Attachment) => void;
  onCardClick: (card: KanbanCardType, columnId: ColumnId) => void;
  staggerClass?: string;
}

export default function KanbanColumn({
  column,
  onAddCard,
  onDeleteCard,
  onAddAttachment,
  onCardClick,
  staggerClass = '',
}: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({ id: column.id });
  const cardIds = column.cards.map((c) => c.id);
  const columnColor = COLUMN_COLORS[column.id];

  return (
    <div
      className={`flex flex-col rounded-xl w-72 flex-shrink-0 animate-fade-up overflow-hidden ${staggerClass}`}
      style={{
        background: 'var(--color-surface-1)',
        border: '1px solid var(--color-border)',
        borderTop: `3px solid ${columnColor}`,
      }}
    >
      {/* Column header */}
      <div
        className="px-3 py-3"
        style={{
          borderBottom: '1px solid var(--color-border)',
          background: `color-mix(in srgb, ${columnColor} 3%, transparent)`,
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: columnColor }}
            />
            <h2
              className="text-[13px] font-semibold tracking-wide font-[family-name:var(--font-display)]"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {column.title}
            </h2>
          </div>
          <span
            className="text-[11px] tabular-nums"
            style={{ color: 'var(--color-text-tertiary)' }}
          >
            {column.cards.length}
          </span>
        </div>
      </div>

      {/* Cards area */}
      <div
        ref={setNodeRef}
        className="flex-1 flex flex-col gap-1.5 p-2 overflow-y-auto min-h-[120px]"
      >
        <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
          {column.cards.map((card) => (
            <KanbanCard
              key={card.id}
              card={card}
              columnId={column.id}
              onDelete={onDeleteCard}
              onAddAttachment={onAddAttachment}
              onCardClick={onCardClick}
            />
          ))}
        </SortableContext>

        {/* Empty state */}
        {column.cards.length === 0 && (
          <div className="flex-1 flex items-center justify-center py-6">
            <span
              className="text-[11px] italic"
              style={{ color: 'var(--color-text-tertiary)' }}
            >
              No cards yet
            </span>
          </div>
        )}
      </div>

      {/* Add card form */}
      <div
        className="p-2"
        style={{ borderTop: '1px solid var(--color-border)', opacity: 0.7 }}
      >
        <AddCardForm columnId={column.id} onAdd={onAddCard} />
      </div>
    </div>
  );
}
