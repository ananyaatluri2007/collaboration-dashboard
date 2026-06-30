import { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Search, Undo2, Redo2, Plus, MoreHorizontal, MessageSquare, 
  Home, Folder, CheckSquare, Settings, LogOut, Sparkles,
  Command, Wifi, WifiOff, Users, Moon, Sun, LayoutGrid, List
} from 'lucide-react';

interface Task {
  id: string;
  title: string;
  status: 'Ideas' | 'In-Progress' | 'Done';
  priority: 'High' | 'Medium' | 'Low';
  assignee: string;
  progress: number;
  avatar: string;
  color: string;
  borderClass: string;
  ideasContent: string;
  inProgressContent: string;
}

interface PresenceUser {
  id: string;
  name: string;
  avatar: string;
  status: 'active' | 'idle';
  currentViewing: string;
}

const INITIAL_TASKS: Task[] = [
  { 
    id: 't1', 
    title: 'Product Roadmap Q3', 
    status: 'Ideas', 
    priority: 'High', 
    assignee: 'IN', 
    progress: 35, 
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=60', 
    color: 'text-rose-400 bg-rose-500/10', 
    borderClass: 'border-rose-500/20',
    ideasContent: 'This structural master track details core corporate product expansions across alternative delivery vectors, specializing in rapid cluster provisioning loops.',
    inProgressContent: 'Reviewing strategic integration metrics and drafting low-latency edge pipeline models.'
  },
  { 
    id: 't2', 
    title: 'UI/UX Design Tokens', 
    status: 'In-Progress', 
    priority: 'Medium', 
    assignee: 'HL', 
    progress: 55, 
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&auto=format&fit=crop&q=60', 
    color: 'text-amber-400 bg-amber-500/10', 
    borderClass: 'border-amber-500/20',
    ideasContent: 'Design specifications for colors, typography, layout dimensions, and adaptive semantic spacing tokens across cross-platform frameworks.',
    inProgressContent: 'Mapping out master JSON schema format properties to sync with downstream engineering tool design plugins natively.'
  },
  { 
    id: 't3', 
    title: 'GraphQL Gateway Deployment', 
    status: 'Done', 
    priority: 'Low', 
    assignee: 'MB', 
    progress: 100, 
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=80&auto=format&fit=crop&q=60', 
    color: 'text-emerald-400 bg-emerald-500/10', 
    borderClass: 'border-emerald-500/20',
    ideasContent: 'Initial architecture definition for aggregating highly distributed backend graph microservices into a single unified workspace query catalog.',
    inProgressContent: 'Successfully completed rigorous staging cluster traffic stress tests and permanently routed production entry points to the primary edge.'
  }
];

const MOCK_PRESENCE: PresenceUser[] = [
  { id: 'u1', name: 'Sarah Connor', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=60', status: 'active', currentViewing: 't1' },
  { id: 'u2', name: 'Alex Rivera', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60', status: 'active', currentViewing: 't2' },
  { id: 'u3', name: 'Elena Rostova', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60', status: 'idle', currentViewing: 't1' }
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('nexus_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [activeTask, setActiveTask] = useState<Task>(() => {
    return tasks[0] || INITIAL_TASKS[0];
  });

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('nexus_theme') !== 'light';
  });

  const [viewMode, setViewMode] = useState<'board' | 'timeline'>('board');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedStageFilter, setSelectedStageFilter] = useState<string | null>(null);
  const [presenceUsers, setPresenceUsers] = useState<PresenceUser[]>(MOCK_PRESENCE);
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isCmdPaletteOpen, setIsCmdPaletteOpen] = useState<boolean>(false);
  const [cmdSearch, setCmdSearch] = useState<string>('');
  const [history, setHistory] = useState<Task[][]>([INITIAL_TASKS]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    '[system]: Core Engine Matrix V2 established.',
    '[system]: Dynamic pipeline connection active.'
  ]);

  useEffect(() => {
    localStorage.setItem('nexus_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('nexus_theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const pushLog = useCallback((logText: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setTerminalLogs(prev => [...prev.slice(-4), `[${timestamp}]: ${logText}`]);
  }, []);

  const updateTasksWithHistory = (newTasks: Task[], logDescription: string) => {
    const nextHistory = history.slice(0, historyIndex + 1);
    setHistory([...nextHistory, newTasks]);
    setHistoryIndex(nextHistory.length);
    setTasks(newTasks);
    pushLog(logDescription);
  };

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setTasks(history[prevIndex]);
      if (history[prevIndex].length > 0) {
        const matchingActive = history[prevIndex].find(t => t.id === activeTask.id);
        if (matchingActive) {
          setActiveTask(matchingActive);
        } else if (history[prevIndex][0]) {
          setActiveTask(history[prevIndex][0]);
        }
      }
      pushLog('Executed historical Undo operation restoration.');
    }
  }, [historyIndex, history, activeTask.id, pushLog]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setTasks(history[nextIndex]);
      const matchingActive = history[nextIndex].find(t => t.id === activeTask.id);
      if (matchingActive) {
        setActiveTask(matchingActive);
      }
      pushLog('Executed historical Redo operation restoration.');
    }
  }, [historyIndex, history, activeTask.id, pushLog]);

  useEffect(() => {
    const liveStreamInterval = setInterval(() => {
      if (!isOnline) return;

      setTasks(prevTasks => {
        return prevTasks.map(t => {
          if (t.id === 't2' && t.progress < 100) {
            return { ...t, progress: Math.min(t.progress + 3, 100) };
          }
          return t;
        });
      });

      setPresenceUsers(prevUsers => prevUsers.map(user => {
        if (Math.random() > 0.65 && tasks.length > 0) {
          const randomTaskPointer = tasks[Math.floor(Math.random() * tasks.length)];
          if (randomTaskPointer) {
            return {
              ...user,
              currentViewing: randomTaskPointer.id,
              status: Math.random() > 0.25 ? 'active' : 'idle'
            };
          }
        }
        return user;
      }));
    }, 6000);

    return () => clearInterval(liveStreamInterval);
  }, [isOnline, tasks]);

  useEffect(() => {
    const handleGlobalShortcuts = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCmdPaletteOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setIsCmdPaletteOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && e.shiftKey) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleGlobalShortcuts);
    return () => window.removeEventListener('keydown', handleGlobalShortcuts);
  }, [handleUndo, handleRedo]);

  const createNewBlueprint = (customTitleText?: string) => {
    const targetTitle = customTitleText || prompt("Enter structural workspace blueprint name:");
    if (!targetTitle || targetTitle.trim() === "") return;

    setIsLoading(true);
    setTimeout(() => {
      const generatedNode: Task = {
        id: `t-${Date.now()}`,
        title: targetTitle.trim(),
        status: 'Ideas',
        priority: 'Medium',
        assignee: 'DEV',
        progress: 10,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80',
        color: 'text-purple-400 bg-purple-500/10',
        borderClass: 'border-purple-500/20',
        ideasContent: 'Initial placeholder layout metrics mapped for custom blueprint records.',
        inProgressContent: 'Awaiting downstream structural deployment pipeline validation hooks.'
      };

      const unifiedSet = [generatedNode, ...tasks];
      updateTasksWithHistory(unifiedSet, `Dispatched live workspace file node: ${targetTitle}`);
      setActiveTask(generatedNode);
      setIsLoading(false);
    }, 350);
  };

  const handleUpdateStatus = (taskId: string, targetStatus: 'Ideas' | 'In-Progress' | 'Done') => {
    const executionShift = tasks.map(t => {
      if (t.id === taskId) {
        return { 
          ...t, 
          status: targetStatus, 
          progress: targetStatus === 'Done' ? 100 : targetStatus === 'In-Progress' ? 50 : 10 
        };
      }
      return t;
    });

    updateTasksWithHistory(executionShift, `Mutated task state destination phase to: [${targetStatus}]`);
    const refreshedActive = executionShift.find(x => x.id === activeTask.id);
    if (refreshedActive) setActiveTask(refreshedActive);
  };

  const activeFilteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const matchQuery = t.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchPill = selectedStageFilter ? t.status === selectedStageFilter : true;
      return matchQuery && matchPill;
    });
  }, [tasks, searchQuery, selectedStageFilter]);

  const commandFilteredItems = useMemo(() => {
    if (!cmdSearch.trim()) return tasks;
    return tasks.filter(t => t.title.toLowerCase().includes(cmdSearch.toLowerCase()));
  }, [tasks, cmdSearch]);

  return (
    <div className={`h-screen w-screen flex overflow-hidden relative transition-colors duration-300 font-sans ${isDarkMode ? 'bg-[#0c0f1d] text-slate-300' : 'bg-[#f8fafc] text-slate-700'}`}>
      <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.12] pointer-events-none" />

      <aside className={`w-64 border-r flex flex-col justify-between shrink-0 p-4 z-20 transition-all ${isDarkMode ? 'bg-[#0d111c] border-slate-900/80' : 'bg-white border-slate-200'}`}>
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <div className="h-7 w-7 rounded-lg bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center font-black text-white text-xs shadow-md">N</div>
              <span className={`text-xs font-bold tracking-wider uppercase ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Nexus Workspace</span>
            </div>
            
            <button 
              onClick={() => { setIsOnline(!isOnline); pushLog(`Network configuration toggled manual state to ${!isOnline ? 'ONLINE' : 'OFFLINE'}`); }} 
              className={`p-1 rounded-md transition-colors cursor-pointer ${isOnline ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10'}`}
            >
              {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            </button>
          </div>

          <button 
            onClick={() => createNewBlueprint()} 
            className="w-full p-2.5 rounded-xl bg-gradient-to-r from-purple-600/20 via-indigo-600/10 to-cyan-600/20 border border-indigo-500/30 text-xs font-medium text-purple-300 flex items-center justify-between shadow-sm hover:border-indigo-400/60 transition-all active:scale-95 cursor-pointer"
          >
            <span className="flex items-center gap-2"><Plus className="h-3.5 w-3.5 text-purple-400" /> New Blueprint</span>
            <Sparkles className="h-3 w-3 text-cyan-400 animate-pulse" />
          </button>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 tracking-wider uppercase px-2">
              <span>Documents</span>
              <Plus className="h-3 w-3 cursor-pointer hover:text-indigo-400 transition-colors" onClick={() => createNewBlueprint()} />
            </div>
            
            <div className="space-y-1 max-h-40 overflow-y-auto custom-scrollbar">
              {tasks.map(t => {
                const isActiveSelection = t.id === activeTask.id;
                return (
                  <div 
                    key={t.id} 
                    onClick={() => { setActiveTask(t); pushLog(`Transferred focal sheet document node target context to: [${t.title}]`); }} 
                    className={`group p-2 rounded-xl border text-xs font-medium flex items-center justify-between transition-all cursor-pointer ${
                      isActiveSelection 
                        ? 'border-indigo-500/80 bg-indigo-500/10 text-white shadow-sm' 
                        : 'border-transparent hover:bg-slate-800/30 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="truncate pr-1">{t.title}</span>
                    <MoreHorizontal className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 text-slate-500 hover:text-slate-300 transition-opacity" />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase px-2 block">Stage Filter Tokens</span>
            <div className="flex flex-wrap gap-1 px-2">
              {['Ideas', 'In-Progress', 'Done'].map(stage => {
                const isSelected = selectedStageFilter === stage;
                return (
                  <button 
                    key={stage} 
                    onClick={() => setSelectedStageFilter(isSelected ? null : stage)} 
                    className={`px-2 py-0.5 rounded-full text-[10px] font-medium transition-all cursor-pointer ${
                      isSelected 
                        ? 'bg-indigo-600 text-white border border-indigo-400 shadow-sm' 
                        : 'bg-slate-800/40 text-slate-400 border border-transparent hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {stage}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-900/60 px-2 text-slate-500">
          <Home className="h-4 w-4 hover:text-indigo-400 cursor-pointer transition-colors" />
          <Folder className="h-4 w-4 hover:text-indigo-400 cursor-pointer transition-colors" />
          <CheckSquare className="h-4 w-4 hover:text-indigo-400 cursor-pointer transition-colors" />
          <MessageSquare className="h-4 w-4 hover:text-indigo-400 cursor-pointer transition-colors" />
          <Settings className="h-4 w-4 hover:text-indigo-400 cursor-pointer transition-colors" />
          <LogOut className="h-4 w-4 hover:text-rose-400 cursor-pointer transition-colors" />
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        <header className={`p-4 border-b flex items-center justify-between gap-4 shrink-0 backdrop-blur-md transition-all ${isDarkMode ? 'bg-[#141929]/40 border-slate-900' : 'bg-white/80 border-slate-200'}`}>
          <div className={`flex items-center gap-2 max-w-md w-full border px-3 py-1.5 rounded-xl text-xs transition-all ${isDarkMode ? 'bg-white/5 border-slate-800/80 focus-within:border-indigo-500/50' : 'bg-slate-100 border-slate-200 focus-within:border-indigo-400'}`}>
            <Search className="h-3.5 w-3.5 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search workflows (Press ⌘K for commands)..." 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)} 
              className="bg-transparent w-full outline-none text-current placeholder-slate-500 text-xs" 
            />
            <button 
              onClick={() => setIsCmdPaletteOpen(true)} 
              className="flex items-center gap-0.5 text-slate-500 hover:text-indigo-400 pl-1 border-l border-slate-800/60 cursor-pointer font-medium"
            >
              <Command className="h-3 w-3" />K
            </button>
          </div>
          
          <div className="flex items-center gap-4 shrink-0">
            <div className="flex items-center gap-1.5 bg-slate-500/5 px-2.5 py-1 rounded-xl border border-slate-800/30">
              <Users className="h-3 w-3 text-slate-400" />
              <div className="flex -space-x-1.5 overflow-hidden">
                {presenceUsers.map(u => (
                  <img 
                    key={u.id} 
                    className={`w-5 h-5 rounded-full object-cover ring-1 ${u.status === 'active' ? 'ring-emerald-400' : 'ring-amber-400'}`} 
                    src={u.avatar} 
                    alt={u.name} 
                  />
                ))}
              </div>
            </div>
            
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)} 
              className={`p-1.5 rounded-lg border transition-all cursor-pointer ${isDarkMode ? 'bg-slate-900 border-slate-800 text-amber-400' : 'bg-slate-100 border-slate-200 text-slate-700'}`}
            >
              {isDarkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </header>

        <div className="flex-1 flex min-h-0">
          <div className={`flex-1 p-4 overflow-y-auto flex flex-col gap-4 custom-scrollbar transition-all ${isDarkMode ? 'bg-[#121624]' : 'bg-[#f1f5f9]'}`}>
            <div className="flex items-center justify-between shrink-0">
              <div className="flex gap-1 bg-white dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                <button 
                  onClick={handleUndo} 
                  disabled={historyIndex === 0} 
                  className="p-1.5 rounded text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                </button>
                <button 
                  onClick={handleRedo} 
                  disabled={historyIndex === history.length - 1} 
                  className="p-1.5 rounded text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                >
                  <Redo2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex bg-white dark:bg-slate-900 p-0.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <button 
                  onClick={() => setViewMode('board')} 
                  className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${viewMode === 'board' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" /> Board View
                </button>
                <button 
                  onClick={() => setViewMode('timeline')} 
                  className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${viewMode === 'timeline' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <List className="h-3.5 w-3.5" /> Audit Timeline
                </button>
              </div>
            </div>

            {isLoading ? (
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 flex-1 animate-pulse space-y-4 border border-slate-200 dark:border-slate-800">
                <div className="h-6 bg-slate-400/20 rounded w-1/4" />
                <div className="h-24 bg-slate-400/10 rounded w-full" />
                <div className="h-12 bg-slate-400/10 rounded w-1/2" />
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex-1 flex flex-col gap-4 overflow-y-auto custom-scrollbar">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${activeTask.color} ${activeTask.borderClass}`}>
                      {activeTask.status}
                    </span>
                    <h1 className="text-xl font-bold text-slate-900 dark:text-white">{activeTask.title}</h1>
                  </div>
                </div>

                {viewMode === 'board' ? (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 mt-2">
                    <div className="lg:col-span-2 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800/60 p-4 rounded-xl space-y-4 text-xs">
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-slate-200 mb-1 tracking-wider text-cyan-500 uppercase text-[10px]">1. Conceptual Planning Notes</h3>
                        <p className="leading-relaxed text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900/60 p-3 rounded-lg border border-slate-200/60 dark:border-slate-800">
                          {activeTask.ideasContent}
                        </p>
                      </div>
                      
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-slate-200 mb-1 tracking-wider text-amber-500 uppercase text-[10px]">2. Integration Phase Logs</h3>
                        <p className="leading-relaxed text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900/60 p-3 rounded-lg border border-slate-200/60 dark:border-slate-800">
                          {activeTask.inProgressContent}
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800/60 p-3 rounded-xl flex flex-col gap-2.5 h-fit">
                      <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block mb-1">Quick Status Re-routing</span>
                      {(['Ideas', 'In-Progress', 'Done'] as const).map(statusOpt => (
                        <button 
                          key={statusOpt} 
                          onClick={() => handleUpdateStatus(activeTask.id, statusOpt)} 
                          className={`w-full p-2.5 rounded-xl text-left text-xs font-semibold border transition-all flex items-center justify-between cursor-pointer ${
                            activeTask.status === statusOpt 
                              ? 'bg-indigo-600 text-white border-indigo-400 shadow-sm' 
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-current hover:border-slate-400'
                          }`}
                        >
                          <span>Assign to {statusOpt}</span>
                          <span className="text-[10px] opacity-40 font-mono">⮕</span>
                        </button>
                      ))}
                    </div>

                  </div>
                ) : (
                  <div className="flex-1 min-h-60 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800/60 rounded-xl p-4 font-mono text-xs text-slate-500 dark:text-slate-400 space-y-2">
                    <p className="text-indigo-400 font-bold border-b border-slate-800/60 pb-1 mb-2">--- Core Data Workflow Operations Stream ---</p>
                    <p>• [Commit Registry Node Hash Token ID]: <span className="text-slate-800 dark:text-slate-200">{activeTask.id.toUpperCase()}</span></p>
                    <p>• [Target Matrix Workflow Location Stage]: <span className="text-slate-800 dark:text-slate-200">{activeTask.status}</span></p>
                    <p>• [Calculated Phase Ingestion Percentage Tracker]: <span className="text-indigo-400 font-bold">{activeTask.progress}% Complete</span></p>
                    <p>• [Current System History Index State Offset Pointer]: Frame_0{historyIndex}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className={`w-[440px] border-l p-4 flex flex-col gap-4 overflow-hidden shrink-0 backdrop-blur-xl transition-all ${isDarkMode ? 'bg-[#101424]/90 border-slate-900' : 'bg-slate-50 border-slate-200'}`}>
            <div className="flex items-center justify-between shrink-0">
              <h3 className="text-xs font-bold tracking-wide uppercase text-slate-400">Stage Pipeline Flow Matrix</h3>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            
            <div className="flex-1 grid grid-cols-3 gap-2 min-h-0 overflow-hidden">
              {(['Ideas', 'In-Progress', 'Done'] as const).map((stage) => {
                const columnSubset = activeFilteredTasks.filter(t => t.status === stage);
                return (
                  <div key={stage} className={`border p-2 rounded-xl flex flex-col min-h-0 transition-all ${isDarkMode ? 'bg-slate-900/40 border-slate-800/60' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center justify-between mb-2 shrink-0 px-1">
                      <span className="text-[9px] font-bold font-mono text-slate-400 uppercase">{stage}</span>
                      <span className="text-[9px] font-mono font-bold text-slate-500">({columnSubset.length})</span>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5 custom-scrollbar">
                      {columnSubset.map(task => {
                        const isFocusedNode = task.id === activeTask.id;
                        return (
                          <div 
                            key={task.id} 
                            onClick={() => { setActiveTask(task); pushLog(`Transferred workspace active view context index point directly to task node: [${task.title}]`); }} 
                            className={`p-2 rounded-lg border text-left cursor-pointer shadow-sm flex flex-col gap-1.5 transition-all duration-150 transform active:scale-[0.97] ${
                              isFocusedNode 
                                ? 'bg-indigo-500/10 border-indigo-500 ring-1 ring-indigo-500/20' 
                                : isDarkMode ? 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700' : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <p className="text-[10px] font-bold line-clamp-2 leading-snug">{task.title}</p>
                            <div className="flex items-center justify-between text-[8px] text-slate-500 pt-1 border-t border-slate-800/30">
                              <span className="font-mono bg-slate-800/40 px-1 rounded text-slate-400">{task.assignee}</span>
                              <span className="font-bold text-indigo-400">{task.progress}%</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 shrink-0 border-t border-slate-800/40">
              
              <div className="p-2 bg-[#090c15] text-slate-400 font-mono text-[9px] rounded-lg border border-slate-900/60 shadow-xl flex flex-col h-24 overflow-hidden">
                <div className="flex items-center justify-between text-slate-600 pb-0.5 mb-1 border-b border-slate-900">
                  <span>Terminal Diagnostics</span>
                </div>
                <div className="space-y-0.5 overflow-y-auto flex-1 custom-scrollbar">
                  {terminalLogs.map((log, idx) => (
                    <p key={idx} className={idx === terminalLogs.length - 1 ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                      {log}
                    </p>
                  ))}
                </div>
              </div>

              <div className="p-2 bg-[#090c15] text-slate-400 font-mono text-[9px] rounded-lg border border-slate-900/60 shadow-xl flex flex-col h-24 justify-between">
                <div className="flex items-center justify-between text-slate-600 pb-0.5 mb-0.5 border-b border-slate-900">
                  <span>Telemetry Registry</span>
                </div>
                <div className="flex justify-between text-[9px] text-slate-500">
                  <span>ACTIVE NODES:</span>
                  <span className="text-indigo-400 font-bold">{tasks.length} Active</span>
                </div>
                <div className="flex justify-between text-[9px] text-slate-500">
                  <span>BUFFER SIZE:</span>
                  <span className="text-amber-400 font-bold">{history.length} Saved</span>
                </div>
              </div>

            </div>
          </aside>
        </div>
      </main>

      {isCmdPaletteOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-start justify-center pt-[15vh] z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-fade-in">
            
            <div className="p-3 border-b border-slate-800 flex items-center gap-2 bg-slate-950/40">
              <Search className="h-4 w-4 text-indigo-400" />
              <input 
                type="text" 
                placeholder="Search workflows, command nodes... (Press ESC to exit)" 
                value={cmdSearch} 
                onChange={(e) => setCmdSearch(e.target.value)} 
                className="bg-transparent w-full outline-none text-xs text-white placeholder-slate-500" 
                autoFocus 
              />
            </div>
            
            <div className="max-h-60 overflow-y-auto p-2 text-xs space-y-0.5 custom-scrollbar">
              <div 
                onClick={() => { createNewBlueprint(cmdSearch); setIsCmdPaletteOpen(false); setCmdSearch(''); }} 
                className="p-2 rounded-lg hover:bg-indigo-600 hover:text-white text-slate-300 cursor-pointer transition-colors flex items-center justify-between"
              >
                <span>✨ Create dynamic component item target: "{cmdSearch || 'Untitled Structural Element'}"</span>
                <span className="text-[10px] font-mono opacity-50">Enter</span>
              </div>
              
              {commandFilteredItems.length > 0 && (
                <div className="pt-2 pb-1 px-2 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  Jump focus directly to node item
                </div>
              )}
              
              {commandFilteredItems.map(item => (
                <div 
                  key={item.id} 
                  onClick={() => { setActiveTask(item); setIsCmdPaletteOpen(false); setCmdSearch(''); pushLog(`Transferred viewport focus via fuzzy terminal search to node: [${item.title}]`); }} 
                  className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer flex items-center justify-between transition-colors"
                >
                  <span className="font-medium">📂 {item.title}</span>
                  <span className="text-[9px] font-mono opacity-50 bg-slate-950 px-1.5 py-0.2 rounded">{item.status}</span>
                </div>
              ))}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}