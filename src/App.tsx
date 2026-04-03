/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Circle, 
  FileText, 
  Folder as FolderIcon, 
  Tag as TagIcon, 
  Settings, 
  Plus, 
  ArrowLeft, 
  MoreVertical, 
  Bold, 
  Italic, 
  List, 
  Link as LinkIcon, 
  Quote, 
  Check,
  ChevronDown,
  ArrowUpRight,
  Sparkles,
  Wand2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { Note, Folder, Tag, Screen } from './types';
import { INITIAL_NOTES, INITIAL_FOLDERS, INITIAL_TAGS } from './constants';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export default function App() {
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES);
  const [folders] = useState<Folder[]>(INITIAL_FOLDERS);
  const [tags] = useState<Tag[]>(INITIAL_TAGS);
  const [currentNote, setCurrentNote] = useState<Note | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAiProcessing, setIsAiProcessing] = useState(false);

  const filteredNotes = useMemo(() => {
    if (!searchQuery) return notes;
    return notes.filter(n => 
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      n.content.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [notes, searchQuery]);

  const handleCreateNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: '',
      content: '',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase(),
      tags: ['DRAFT'],
      folderId: 'personal',
    };
    setCurrentNote(newNote);
    setScreen('editor');
  };

  const handleEditNote = (note: Note) => {
    setCurrentNote(note);
    setScreen('editor');
  };

  const handleSaveNote = () => {
    if (!currentNote) return;
    setNotes(prev => {
      const exists = prev.find(n => n.id === currentNote.id);
      if (exists) {
        return prev.map(n => n.id === currentNote.id ? currentNote : n);
      }
      return [currentNote, ...prev];
    });
    setScreen('dashboard');
  };

  const improveText = async () => {
    if (!currentNote || !currentNote.content) return;
    setIsAiProcessing(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Improve the following text for clarity, flow, and professional tone while maintaining its original meaning. Return only the improved text:\n\n${currentNote.content}`,
      });
      if (response.text) {
        setCurrentNote({ ...currentNote, content: response.text.trim() });
      }
    } catch (error) {
      console.error("AI Error:", error);
    } finally {
      setIsAiProcessing(false);
    }
  };

  const organizeText = async () => {
    if (!currentNote || !currentNote.content) return;
    setIsAiProcessing(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Organize the following notes into a structured format with clear headings and bullet points where appropriate. Return only the organized text:\n\n${currentNote.content}`,
      });
      if (response.text) {
        setCurrentNote({ ...currentNote, content: response.text.trim() });
      }
    } catch (error) {
      console.error("AI Error:", error);
    } finally {
      setIsAiProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-outline-variant/20 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          {screen === 'editor' && (
            <button onClick={() => setScreen('dashboard')} className="p-2 hover:bg-surface-container transition-none">
              <ArrowLeft size={20} />
            </button>
          )}
          <div className="flex items-center gap-1 font-headline font-bold text-xl tracking-tight">
            <Circle size={12} fill="currentColor" />
            <span>dot notes</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {screen === 'editor' ? (
            <div className="flex items-center gap-2">
              <button 
                onClick={handleSaveNote}
                className="px-4 py-2 bg-primary text-on-primary font-headline text-[11px] font-bold uppercase tracking-widest hover:bg-primary/90"
              >
                SAVE
              </button>
              <button className="p-2 hover:bg-surface-container">
                <MoreVertical size={20} />
              </button>
            </div>
          ) : (
            <button onClick={() => setScreen('dashboard')} className="p-2 hover:bg-surface-container">
              <Search size={20} />
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 pt-12 pb-32">
        <AnimatePresence mode="wait">
          {screen === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <section className="mb-12">
                <input 
                  type="text" 
                  placeholder="SEARCH NOTES..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent border-b border-outline outline-none py-4 font-headline text-3xl md:text-5xl tracking-tighter placeholder:text-outline-variant focus:border-primary transition-all"
                />
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <span className="font-headline text-[10px] uppercase tracking-[0.1em] text-outline font-bold">FILTER BY</span>
                  <div className="flex flex-wrap gap-2">
                    <button className="px-4 py-1.5 border border-primary bg-primary text-on-primary font-headline text-[11px] font-bold uppercase tracking-wider">
                      ALL RESULTS
                    </button>
                    <button className="px-4 py-1.5 border border-outline-variant hover:border-primary bg-transparent text-primary font-headline text-[11px] font-bold uppercase tracking-wider flex items-center gap-2">
                      DATE <ChevronDown size={14} />
                    </button>
                    <button className="px-4 py-1.5 border border-outline-variant hover:border-primary bg-transparent text-primary font-headline text-[11px] font-bold uppercase tracking-wider flex items-center gap-2">
                      TAGS <ChevronDown size={14} />
                    </button>
                  </div>
                </div>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
                <div className="md:col-span-8">
                  <div className="mb-6 flex justify-between items-end border-b border-outline-variant pb-2">
                    <h2 className="font-headline text-xs font-extrabold uppercase tracking-widest">RECENTLY EDITED</h2>
                    <span className="font-headline text-[10px] text-outline uppercase tracking-widest">Showing {filteredNotes.length} results</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    {filteredNotes.map((note, idx) => (
                      <div 
                        key={note.id}
                        onClick={() => handleEditNote(note)}
                        className={`group p-6 cursor-pointer border-l-0 hover:border-l-4 border-primary transition-all ${idx === 0 ? 'bg-primary text-on-primary' : 'hover:bg-surface-container-low'}`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-headline text-2xl tracking-tight leading-none">{note.title || 'Untitled Note'}</h3>
                          <ArrowUpRight size={16} className={idx === 0 ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} />
                        </div>
                        <p className={`font-sans text-sm mb-4 line-clamp-1 ${idx === 0 ? 'opacity-80' : 'text-outline'}`}>
                          {note.content || 'No content...'}
                        </p>
                        <div className="flex items-center gap-4">
                          {note.tags.map(tag => (
                            <span key={tag} className={`font-headline text-[10px] uppercase tracking-widest px-2 py-0.5 border ${idx === 0 ? 'border-on-primary' : 'border-outline-variant text-outline'}`}>
                              {tag}
                            </span>
                          ))}
                          <span className={`font-headline text-[10px] uppercase tracking-widest ${idx === 0 ? 'opacity-80' : 'text-outline'}`}>{note.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-4 flex flex-col gap-12">
                  <div>
                    <h2 className="font-headline text-xs font-extrabold uppercase tracking-widest mb-6 border-b border-outline-variant pb-2">POPULAR TAGS</h2>
                    <div className="flex flex-col gap-2">
                      {tags.map(tag => (
                        <div key={tag.name} className="flex justify-between items-center group cursor-pointer py-1">
                          <span className="font-headline text-xs uppercase tracking-widest group-hover:font-bold">#{tag.name}</span>
                          <span className="font-headline text-[10px] text-outline">{tag.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-surface-container-low p-6">
                    <h2 className="font-headline text-xs font-extrabold uppercase tracking-widest mb-4 border-b border-outline-variant pb-2">SUGGESTED</h2>
                    <p className="font-sans text-xs text-outline leading-relaxed mb-4">
                      You have 12 notes containing the word <strong className="text-primary">"Draft"</strong> that haven't been edited in 6 months.
                    </p>
                    <button className="w-full py-2 border border-primary text-primary font-headline text-[10px] font-bold uppercase tracking-widest hover:bg-primary hover:text-on-primary transition-none">
                      REVIEW ARCHIVE
                    </button>
                  </div>

                  <div className="aspect-square bg-surface-container-highest flex items-center justify-center p-8 relative overflow-hidden">
                    <img 
                      src="https://picsum.photos/seed/texture/400/400?grayscale&blur=2" 
                      alt="Abstract texture" 
                      className="absolute inset-0 w-full h-full object-cover mix-blend-multiply opacity-20"
                      referrerPolicy="no-referrer"
                    />
                    <div className="relative z-10 text-center">
                      <Sparkles size={32} className="mx-auto mb-4" />
                      <p className="font-headline text-lg tracking-tight leading-tight">Searching for a specific date?<br/>Try typing "Oct 2023"</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {screen === 'folders' && (
            <motion.div
              key="folders"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="mb-16">
                <h1 className="font-headline text-[3.5rem] leading-none font-extrabold tracking-tight mb-4">FOLDERS</h1>
                <p className="font-sans text-outline leading-relaxed max-w-lg">Systematic structure for your digital manuscript. Organized by context, priority, and intent.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
                <section className="md:col-span-7">
                  <div className="flex items-center justify-between mb-8 pb-2 border-b border-outline-variant">
                    <h2 className="font-headline text-[0.6875rem] uppercase tracking-[0.15em] font-bold">DIRECTORY</h2>
                    <button className="hover:bg-primary hover:text-on-primary p-1">
                      <Plus size={16} />
                    </button>
                  </div>
                  <div className="flex flex-col gap-1">
                    {folders.map((folder, idx) => (
                      <div 
                        key={folder.id}
                        className={`group flex items-center justify-between py-6 px-4 cursor-pointer transition-none ${idx === 0 ? 'bg-primary text-on-primary' : 'hover:bg-surface-container-low'}`}
                      >
                        <div className="flex items-center gap-4">
                          <FolderIcon size={20} fill={idx === 0 ? 'currentColor' : 'none'} />
                          <span className="font-headline text-lg tracking-tight">{folder.name}</span>
                        </div>
                        <span className={`font-headline text-[0.6875rem] uppercase ${idx === 0 ? 'opacity-70' : 'text-outline'}`}>{folder.noteCount} NOTES</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="md:col-span-5">
                  <div className="flex items-center justify-between mb-8 pb-2 border-b border-outline-variant">
                    <h2 className="font-headline text-[0.6875rem] uppercase tracking-[0.15em] font-bold">METADATA TAGS</h2>
                    <button className="hover:bg-primary hover:text-on-primary p-1">
                      <TagIcon size={16} />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {['PRIORITY', 'DRAFT', 'REFERENCE', 'MEETING', 'CODE', 'RESEARCH', 'FINANCE'].map(tag => (
                      <button key={tag} className="px-4 py-2 border border-outline-variant hover:border-primary font-headline text-[0.75rem] tracking-wider uppercase flex items-center gap-2">
                        <TagIcon size={12} />
                        {tag}
                      </button>
                    ))}
                  </div>

                  <div className="mt-12 p-8 bg-surface-container-low border border-outline-variant/30">
                    <h3 className="font-headline text-lg mb-4 font-bold tracking-tight">STORAGE STATUS</h3>
                    <div className="h-1 bg-outline-variant w-full mb-2">
                      <div className="h-full bg-primary w-2/3"></div>
                    </div>
                    <div className="flex justify-between font-headline text-[0.6875rem] tracking-tighter uppercase text-outline">
                      <span>64% CAPTURED</span>
                      <span>2.4 GB / 4.0 GB</span>
                    </div>
                  </div>
                </section>
              </div>
            </motion.div>
          )}

          {screen === 'editor' && currentNote && (
            <motion.div
              key="editor"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-3xl mx-auto"
            >
              <div className="mb-12 flex flex-col gap-1">
                <span className="font-headline text-[10px] uppercase tracking-[0.1em] text-outline">{currentNote.date} — 14:32</span>
                <input 
                  value={currentNote.title}
                  onChange={(e) => setCurrentNote({ ...currentNote, title: e.target.value })}
                  className="w-full bg-transparent border-b border-outline-variant focus:border-primary outline-none font-headline text-4xl md:text-5xl py-4 placeholder:text-outline-variant text-primary transition-all"
                  placeholder="Note Title"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 mb-8 p-1 bg-surface-container-low border border-outline-variant w-fit">
                <button className="p-2 hover:bg-surface-container-highest"><Bold size={16} /></button>
                <button className="p-2 hover:bg-surface-container-highest"><Italic size={16} /></button>
                <button className="p-2 hover:bg-surface-container-highest"><List size={16} /></button>
                <div className="w-[1px] h-4 bg-outline-variant mx-1"></div>
                <button className="p-2 hover:bg-surface-container-highest"><LinkIcon size={16} /></button>
                <button className="p-2 hover:bg-surface-container-highest"><Quote size={16} /></button>
                <div className="w-[1px] h-4 bg-outline-variant mx-1"></div>
                <button 
                  onClick={improveText}
                  disabled={isAiProcessing}
                  className="flex items-center gap-2 px-3 py-1.5 hover:bg-surface-container-highest text-[10px] font-bold uppercase tracking-widest disabled:opacity-50"
                  title="Improve Text with AI"
                >
                  <Wand2 size={14} />
                  {isAiProcessing ? 'Processing...' : 'Improve'}
                </button>
                <button 
                  onClick={organizeText}
                  disabled={isAiProcessing}
                  className="flex items-center gap-2 px-3 py-1.5 hover:bg-surface-container-highest text-[10px] font-bold uppercase tracking-widest disabled:opacity-50"
                  title="Organize with AI"
                >
                  <Sparkles size={14} />
                  {isAiProcessing ? 'Processing...' : 'Organize'}
                </button>
              </div>

              <textarea 
                value={currentNote.content}
                onChange={(e) => setCurrentNote({ ...currentNote, content: e.target.value })}
                className="w-full min-h-[500px] bg-transparent border-none focus:ring-0 font-sans text-lg leading-[1.8] text-primary placeholder:text-outline-variant resize-none"
                placeholder="Start writing..."
              />

              <footer className="mt-12 py-8 border-t border-outline-variant/30 flex justify-between items-center opacity-60">
                <div className="flex gap-6">
                  <div className="flex flex-col">
                    <span className="font-headline text-[9px] uppercase tracking-widest text-outline">WORDS</span>
                    <span className="font-headline text-sm font-bold">{currentNote.content.split(/\s+/).filter(Boolean).length}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-headline text-[9px] uppercase tracking-widest text-outline">READ TIME</span>
                    <span className="font-headline text-sm font-bold">{Math.ceil(currentNote.content.split(/\s+/).filter(Boolean).length / 200)} MIN</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-headline text-[9px] uppercase tracking-widest text-outline">TAGS:</span>
                  <div className="flex gap-2">
                    {currentNote.tags.map(tag => (
                      <span key={tag} className="bg-surface-container px-2 py-1 text-[10px] font-medium border border-outline-variant/50 uppercase">{tag}</span>
                    ))}
                  </div>
                </div>
              </footer>
            </motion.div>
          )}

          {screen === 'all-notes' && (
            <motion.div
              key="all-notes"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <section className="mb-12">
                <h1 className="font-headline text-5xl font-extrabold tracking-tighter mb-2 uppercase">All Notes</h1>
                <p className="font-headline text-[0.6875rem] uppercase tracking-[0.05em] text-outline">Total capacity: {notes.length} documents</p>
              </section>

              <div className="flex flex-col border border-outline-variant">
                {notes.map((note, idx) => (
                  <article 
                    key={note.id}
                    onClick={() => handleEditNote(note)}
                    className={`group cursor-pointer border-b border-outline-variant last:border-b-0 hover:bg-surface-container-low transition-none ${idx === 1 ? 'bg-primary text-on-primary hover:bg-primary/90' : 'bg-surface'}`}
                  >
                    <div className="p-6 flex flex-col gap-3">
                      <div className="flex justify-between items-start">
                        <h2 className={`font-headline text-xl leading-tight ${idx === 1 ? 'text-on-primary' : 'text-primary'}`}>{note.title || 'Untitled Note'}</h2>
                        <span className={`font-headline text-[0.6875rem] uppercase tracking-[0.05em] pt-1 ${idx === 1 ? 'text-on-primary opacity-60' : 'text-outline'}`}>{note.date}</span>
                      </div>
                      <p className={`font-sans text-md leading-relaxed max-w-2xl ${idx === 1 ? 'text-on-primary opacity-80' : 'text-outline'}`}>
                        {note.content || 'No content...'}
                      </p>
                      <div className="flex gap-2 mt-1">
                        {note.tags.map(tag => (
                          <span key={tag} className={`font-headline text-[0.6rem] px-2 py-0.5 border uppercase ${idx === 1 ? 'border-on-primary' : 'border-outline-variant'}`}>
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* FAB */}
      {screen !== 'editor' && (
        <button 
          onClick={handleCreateNote}
          className="fixed right-6 bottom-24 bg-primary text-on-primary w-14 h-14 flex items-center justify-center z-40 hover:bg-primary/90 active:scale-95 transition-all shadow-xl"
        >
          <Plus size={24} />
        </button>
      )}

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 w-full h-16 bg-white border-t border-outline-variant/20 flex justify-around items-center z-50">
        <button 
          onClick={() => setScreen('all-notes')}
          className={`flex-1 h-full flex flex-col items-center justify-center gap-1 transition-none ${screen === 'all-notes' ? 'bg-primary text-on-primary' : 'hover:bg-surface-container'}`}
        >
          <FileText size={20} fill={screen === 'all-notes' ? 'currentColor' : 'none'} />
          <span className="text-[10px] font-headline font-bold uppercase tracking-widest">Notes</span>
        </button>
        <button 
          onClick={() => setScreen('folders')}
          className={`flex-1 h-full flex flex-col items-center justify-center gap-1 transition-none ${screen === 'folders' ? 'bg-primary text-on-primary' : 'hover:bg-surface-container'}`}
        >
          <FolderIcon size={20} fill={screen === 'folders' ? 'currentColor' : 'none'} />
          <span className="text-[10px] font-headline font-bold uppercase tracking-widest">Folders</span>
        </button>
        <button 
          onClick={() => setScreen('dashboard')}
          className={`flex-1 h-full flex flex-col items-center justify-center gap-1 transition-none ${screen === 'dashboard' ? 'bg-primary text-on-primary' : 'hover:bg-surface-container'}`}
        >
          <TagIcon size={20} fill={screen === 'dashboard' ? 'currentColor' : 'none'} />
          <span className="text-[10px] font-headline font-bold uppercase tracking-widest">Tags</span>
        </button>
        <button 
          className={`flex-1 h-full flex flex-col items-center justify-center gap-1 transition-none hover:bg-surface-container`}
        >
          <Settings size={20} />
          <span className="text-[10px] font-headline font-bold uppercase tracking-widest">Setup</span>
        </button>
      </nav>
    </div>
  );
}
