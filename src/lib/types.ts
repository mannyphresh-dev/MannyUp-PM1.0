export type ColumnId = 'todo' | 'in-progress' | 'complete';

export type Priority = 'urgent' | 'high' | 'medium' | 'low' | 'none';

export interface Attachment {
  id: string;
  name: string;
  type: string;       // MIME type or extension
  size: number;       // bytes
  data: string;       // base64 string
  addedAt: number;
}

export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
  priority?: Priority;
  dueDate?: number;
  attachments?: Attachment[];
  createdAt: number;
}

export interface KanbanColumn {
  id: ColumnId;
  title: string;
  cards: KanbanCard[];
}

export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}
