export interface Note {
  id: string;
  title: string;
  content: string;
  date: string;
  tags: string[];
  folderId: string;
}

export interface Folder {
  id: string;
  name: string;
  noteCount: number;
}

export interface Tag {
  name: string;
  count: number;
}

export type Screen = 'dashboard' | 'folders' | 'editor' | 'all-notes' | 'tags';
