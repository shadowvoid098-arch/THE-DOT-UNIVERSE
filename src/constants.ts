import { Note, Folder, Tag } from './types';

export const INITIAL_FOLDERS: Folder[] = [
  { id: 'personal', name: 'Personal', noteCount: 24 },
  { id: 'work', name: 'Work', noteCount: 12 },
  { id: 'projects', name: 'Projects', noteCount: 8 },
  { id: 'archives', name: 'Archives', noteCount: 156 },
];

export const INITIAL_TAGS: Tag[] = [
  { name: 'DESIGN', count: 128 },
  { name: 'PROJECTS', count: 45 },
  { name: 'PERSONAL', count: 32 },
  { name: 'ARCHIVE', count: 12 },
];

export const INITIAL_NOTES: Note[] = [
  {
    id: '1',
    title: 'Architectural site analysis for the Berlin Pavilion',
    content: 'Reviewing sun paths and local concrete suppliers for the foundation phase. The site requires careful consideration of the existing topography...',
    date: '24 OCT 2023',
    tags: ['PROJECTS'],
    folderId: 'projects',
  },
  {
    id: '2',
    title: 'Grocery list & weekend meal prep',
    content: 'Whole wheat flour, organic eggs, sourdough starter maintenance, cold brew beans. Need to check the local market for seasonal vegetables...',
    date: '22 OCT 2023',
    tags: ['PERSONAL'],
    folderId: 'personal',
  },
  {
    id: '3',
    title: 'Q4 Revenue projections final draft',
    content: 'Adjusted growth targets based on recent hardware subscription spikes in EMEA. We are seeing a significant trend towards modular services...',
    date: '19 OCT 2023',
    tags: ['WORK'],
    folderId: 'work',
  },
  {
    id: '4',
    title: 'The Philosophy of Analog Tools',
    content: 'Thinking about why we crave friction in a frictionless digital landscape. Reading list: The Revenge of Analog, Shop Class as Soulcraft...',
    date: '15 OCT 2023',
    tags: ['DRAFTS'],
    folderId: 'personal',
  },
];
