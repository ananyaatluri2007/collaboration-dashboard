import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, Sun, Moon, Search, Command, Plus, 
  Undo2, Redo2, Wifi, WifiOff, GripVertical
} from 'lucide-react';

interface DocumentItem {
  id: string;
  title: string;
  content: string;
  category: 'ideas' | 'in-progress' | 'done';
}

interface UserPresence {
  id: string;
  name: string;
  avatar: string;
  activeDocId?: string;
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return localStorage.getItem('theme') as 'light' | 'dark' || 'dark';
  });
  
  const [documents, setDocuments] = useState<DocumentItem[]>(() => {
    const saved = localStorage.getItem('docs');
    return saved ? JSON.parse(saved) : [
      { id: '1', title: 'Product Roadmap Q3', content: 'Focusing on scaling real-time collaboration engines.', category: 'ideas' },
      { id: '2', title: 'UI/UX Design Tokens', content: 'Migrating layout structures to Tailwind system rules.', category: 'in-progress' },
      { id: '3', title: 'GraphQL Gateway Deployment', content: 'Completed production deployment of federated graph endpoints.', category: 'done' }
    ];
  });

  const [activeDoc, setActiveDoc] = useState<DocumentItem>(documents[0] || null);
  const [history, setHistory] = useState<DocumentItem[][]>([]);
  const [historyPointer, setHistoryPointer] = useState(-1);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  const [presences, setPresences] = useState<UserPresence[]>([
    { id: 'u1', name: 'Sarah Connor', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' },
    { id: 'u2', name: 'Alex Mercer', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150' }
  ]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('docs', JSON.stringify(documents));
  }, [documents]);

  useEffect(() => {
    const online = () => setIsOnline(true);
    const offline = () => setIsOnline(false);
    window.addEventListener('online', online);
    window.addEventListener('offline', offline);
    return () => {
      window.removeEventListener('online', online);
      window.removeEventListener('offline', offline);
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!isOnline) return;
      setPresences(prev => prev.map(p => ({
        ...p,
        activeDocId: Math.random() > 0.4 ? activeDoc?.id : undefined
      })));
    }, 3500);
    return () => clearInterval(interval);
  }, [activeDoc, isOnline]);

  const updateDocumentsWithHistory = (newDocs: DocumentItem[]) => {
    const updatedHistory = history.slice(0, historyPointer + 1);
    setHistory([...updatedHistory, documents]);
    setHistoryPointer(updatedHistory.length);
    setDocuments(newDocs);
  };

  const handleUndo = useCallback(() => {
    if (historyPointer >= 0) {
      setDocuments(history[historyPointer]);
      setHistoryPointer(historyPointer - 1);
    }
  }, [history, historyPointer]);

  const handleRedo = useCallback(() => {
    if (historyPointer < history.length - 1) {
      const nextPointer = historyPointer + 1;
      setDocuments(history[nextPointer]);
      setHistoryPointer(nextPointer);
    }
  }, [history, historyPointer]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!activeDoc) return;
    const updatedDoc = { ...activeDoc, content: e.target.value };
    setActiveDoc(updatedDoc);
    
    const nextDocs = documents.map(d => d.id === activeDoc.id ? updatedDoc : d);
    updateDocumentsWithHistory(nextDocs);
  };

  const createNewDocument = () => {
    setIsLoading(true);
    setTimeout(() => {
      const newDoc: DocumentItem = {
        id: Date.now().toString(),
        title: 'Untitled Document Design',
        content: 'Start writing markdown parameters...',
        category: 'ideas'
      };
      updateDocumentsWithHistory([newDoc, ...documents]);
      setActiveDoc(newDoc);
      setIsLoading(false);
    }, 400);
  };

  const cycleCategory = (id: string) => {
    const stages: Array<DocumentItem['category']> = ['ideas', 'in-progress', 'done'];
    const updated = documents.map(d => {
      if (d.id === id) {
        const currentIdx = stages.indexOf(d.category);
        const nextIdx = (currentIdx + 1) % stages.length;
        return { ...d, category: stages[nextIdx] };
      }
      return d;
    });
    updateDocumentsWithHistory(updated);
    const syncActive = updated.find(d => d.id === activeDoc?.id);
    if (syncActive) setActiveDoc(syncActive);
  };

  const filteredDocs = documents.filter(d => 
    d.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50 transition-colors duration-200">
      
      <aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between p-4 z-10">
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 font-bold text-base tracking-wider text-indigo-600 dark:text-indigo-400">
              <LayoutDashboard className="w-5 h-5" />
              <span>NEXUS WORKSPACE</span>
            </div>
            <button 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:opacity-80 transition"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>
          </div>

          <button 
            onClick={() => setIsCommandPaletteOpen(true)}
            className="w-full mb-4 flex items-center justify-between text-xs px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-400"
          >
            <span className="flex items-center gap-2"><Search className="w-3.5 h-3.5" /> Search command...</span>
            <kbd className="bg-slate-200 dark:bg-slate-800 px-1 rounded text-[10px]">Ctrl K</kbd>
          </button>

          <button 
            onClick={createNewDocument}
            className="w-full flex items-center justify-center gap-2 text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 px-4 rounded-xl transition shadow-md shadow-indigo-600/10"
          >
            <Plus className="w-4 h-4" /> New Blueprint
          </button>

          <nav className="mt-6 space-y-1">
            <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-2 px-2">Workspaces</p>
            {documents.map(doc => (
              <button
                key={doc.id}
                onClick={() => setActiveDoc(doc)}
                className={`w-full text-left text-xs px-3 py-2 rounded-lg flex items-center justify-between transition ${
                  activeDoc?.id === doc.id 
                    ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-medium' 
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <span className="truncate mr-2">{doc.title}</span>
                <span className="text-[9px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-mono">
                  {doc.category}
                </span>
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 text-xs border-t border-slate-100 dark:border-slate-800 pt-3 text-slate-400 font-medium">
          {isOnline ? (
            <><Wifi className="w-4 h-4 text-emerald-500" /> Live Engine Active</>
          ) : (
            <><WifiOff className="w-4 h-4 text-rose-500" /> Offline Memory Caching</>
          )}
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-950">
        <header className="h-14 border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <button 
              disabled={historyPointer < 0} 
              onClick={handleUndo} 
              className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 transition"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button 
              disabled={historyPointer >= history.length - 1} 
              onClick={handleRedo} 
              className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 transition"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="flex -space-x-1.5">
              {presences.map(user => (
                <div key={user.id} className="relative group">
                  <img 
                    src={user.avatar} 
                    alt={user.name} 
                    className={`w-7 h-7 rounded-full border-2 object-cover transition-transform ${user.activeDocId === activeDoc?.id ? 'border-emerald-500 scale-110' : 'border-slate-200 dark:border-slate-800'}`}
                  />
                  {user.activeDocId === activeDoc?.id && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-slate-950 rounded-full" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </header>

        <div className="flex-1 p-8 overflow-y-auto max-w-2xl mx-auto w-full">
          {isLoading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/3" />
              <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-xl w-full" />
            </div>
          ) : activeDoc ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <input 
                type="text" 
                value={activeDoc.title}
                onChange={(e) => {
                  const updated = { ...activeDoc, title: e.target.value };
                  setActiveDoc(updated);
                  updateDocumentsWithHistory(documents.map(d => d.id === activeDoc.id ? updated : d));
                }}
                className="w-full bg-transparent text-2xl font-bold border-none focus:outline-none tracking-tight"
                placeholder="Document Header"
              />
              <textarea
                value={activeDoc.content}
                onChange={handleContentChange}
                className="w-full h-[60vh] bg-transparent resize-none border-none focus:outline-none text-slate-600 dark:text-slate-300 text-sm leading-relaxed"
                placeholder="Write architectural layout specs..."
              />
            </motion.div>
          ) : (
            <div className="text-center py-20 text-slate-400 text-xs">No project architecture is loaded.</div>
          )}
        </div>
      </main>

      <aside className="w-72 border-l border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/30 p-4 flex flex-col gap-4">
        <div>
          <h3 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase px-1 mb-2">Stage Pipeline Flow</h3>
          <p className="text-[10px] text-slate-400/80 mb-4 px-1 leading-relaxed">Click the drag grip token button to transition components through state streams.</p>
          
          <div className="space-y-3">
            {['ideas', 'in-progress', 'done'].map((stage) => (
              <div key={stage} className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm">
                <span className="text-[11px] font-semibold capitalize text-indigo-600 dark:text-indigo-400 block mb-2">{stage}</span>
                <div className="space-y-1.5">
                  {documents.filter(d => d.category === stage).map(doc => (
                    <div 
                      key={doc.id} 
                      className="p-2 text-xs bg-slate-50 dark:bg-slate-950 rounded-lg flex items-center justify-between border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-all"
                    >
                      <span className="truncate max-w-[150px] font-medium text-slate-700 dark:text-slate-300">{doc.title}</span>
                      <button 
                        onClick={() => cycleCategory(doc.id)}
                        className="p-1 text-slate-400 hover:text-indigo-500 transition cursor-pointer"
                      >
                        <GripVertical className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>

      <AnimatePresence>
        {isCommandPaletteOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-50 flex items-start justify-center pt-[15vh]"
            onClick={() => setIsCommandPaletteOpen(false)}
          >
            <motion.div 
              initial={{ scale: 0.98, y: -8 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.98, y: -8 }}
              className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-xl overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-3 flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                <Command className="w-4 h-4 text-slate-400" />
                <input 
                  autoFocus 
                  type="text" 
                  placeholder="Search index titles..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent text-xs focus:outline-none"
                />
              </div>
              <div className="max-h-48 overflow-y-auto p-1.5">
                {filteredDocs.length > 0 ? filteredDocs.map(doc => (
                  <button
                    key={doc.id}
                    onClick={() => {
                      setActiveDoc(doc);
                      setIsCommandPaletteOpen(false);
                    }}
                    className="w-full text-left text-xs px-3 py-2 rounded-lg hover:bg-indigo-600 hover:text-white flex items-center justify-between transition"
                  >
                    <span className="truncate">{doc.title}</span>
                    <span className="text-[9px] opacity-60 font-mono tracking-wider uppercase">{doc.category}</span>
                  </button>
                )) : (
                  <div className="text-center py-4 text-xs text-slate-400">Zero search index matches</div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}