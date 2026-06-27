import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Plus, Trash2, Send, Loader2, Bot, User, Sparkles, LogOut, Pencil, Menu, X, ChevronLeft, Copy, Check, AlarmClock, Target, ArrowDownToLine } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { ChatSession, Message } from './types';
import { Auth } from './components/Auth';
import { Welcome } from './components/Welcome';

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className={`absolute top-2 right-2 p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-700/50 rounded-lg transition-all z-10 ${
        copied ? 'opacity-100' : 'opacity-0 group-hover/msg:opacity-100'
      }`}
      title="Copy message"
    >
      {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
    </button>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<string | null>(() => {
    try {
      return localStorage.getItem('oxer-mini-user');
    } catch {
      return null;
    }
  });
  const [showWelcome, setShowWelcome] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showClearAllDialog, setShowClearAllDialog] = useState(false);
  const [showAlarmDialog, setShowAlarmDialog] = useState(false);
  const [showProjectDialog, setShowProjectDialog] = useState(false);
  const [alarmTime, setAlarmTime] = useState('5'); // minutes
  const [projectGoal, setProjectGoal] = useState('');
  const [alarmActive, setAlarmActive] = useState(false);
  const [alarmDone, setAlarmDone] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    let interval: number;
    if (alarmActive && remainingSeconds > 0) {
      interval = window.setInterval(() => {
        setRemainingSeconds(prev => prev - 1);
      }, 1000);
    } else if (alarmActive && remainingSeconds === 0) {
      setAlarmActive(false);
      setAlarmDone(true);
    }
    return () => clearInterval(interval);
  }, [alarmActive, remainingSeconds]);

  const handleStartAlarm = () => {
    const mins = parseInt(alarmTime, 10);
    if (!isNaN(mins) && mins > 0) {
      setRemainingSeconds(mins * 60);
      setAlarmActive(true);
      setShowAlarmDialog(false);
    }
  };

  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  // Load sessions on user change
  useEffect(() => {
    if (currentUser) {
      try {
        const saved = localStorage.getItem(`oxer-mini-sessions-${currentUser}`);
        let parsed: ChatSession[] = saved ? JSON.parse(saved) : [];
        
        // Clean up empty sessions
        parsed = parsed.filter((s, i) => s.messages.length > 0 || i === 0);

        if (parsed.length > 0) {
          setSessions(parsed);
          setActiveSessionId(parsed[0].id);
        } else {
          const newSession: ChatSession = {
            id: Math.random().toString(36).substring(2, 9),
            title: 'New Conversation',
            messages: [],
            updatedAt: Date.now(),
          };
          setSessions([newSession]);
          setActiveSessionId(newSession.id);
        }
      } catch (error) {
        console.warn('localStorage error:', error);
      }
    }
  }, [currentUser]);

  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const motivations = [
    "Success is the sum of small efforts, repeated day in and day out.",
    "The future depends on what you do today. Start now.",
    "It always seems impossible until it's done.",
    "Don't stop when you're tired. Stop when you're done.",
    "Focus on your goals, not your obstacles.",
    "Discipline is choosing between what you want now and what you want most."
  ];
  
  const [currentMotivation, setCurrentMotivation] = useState(motivations[0]);

  useEffect(() => {
    if (activeSessionId) {
      setCurrentMotivation(motivations[Math.floor(Math.random() * motivations.length)]);
    }
  }, [activeSessionId]);

  // Initialize a session if none exists
  useEffect(() => {
    if (sessions.length === 0 && currentUser) {
      handleNewChat();
    }
  }, [sessions, currentUser]);

  // Persist sessions
  useEffect(() => {
    if (currentUser && sessions.length > 0) {
      try {
        localStorage.setItem(`oxer-mini-sessions-${currentUser}`, JSON.stringify(sessions));
      } catch (error) {
        console.warn('localStorage error:', error);
      }
    }
  }, [sessions, currentUser]);

  // Scroll to bottom of chat
  useEffect(() => {
    if (autoScroll) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [sessions, activeSessionId, isLoading, autoScroll]);

  const activeSession = sessions.find(s => s.id === activeSessionId) || null;

  const handleNewChat = () => {
    const emptySession = sessions.find(s => s.messages.length === 0);
    if (emptySession) {
      setActiveSessionId(emptySession.id);
      if (window.innerWidth < 768) setSidebarOpen(false);
      return;
    }

    const newSession: ChatSession = {
      id: Math.random().toString(36).substring(2, 9),
      title: 'New Conversation',
      messages: [],
      updatedAt: Date.now(),
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  const handleCreateProject = () => {
    if (!projectGoal.trim()) return;
    
    const newSession: ChatSession = {
      id: Math.random().toString(36).substring(2, 9),
      title: 'Goal: ' + projectGoal.trim(),
      messages: [
        {
          id: Math.random().toString(36).substring(2, 9),
          role: 'model',
          text: `Project context set. I am entirely focused on helping you achieve: **${projectGoal.trim()}**. Let's get started.`,
          timestamp: Date.now()
        }
      ],
      updatedAt: Date.now(),
      isProject: true,
      projectGoal: projectGoal.trim(),
    };
    
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setShowProjectDialog(false);
    setProjectGoal('');
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  const handleDeleteChat = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions(prev => prev.filter(s => s.id !== id));
    if (activeSessionId === id) {
      setActiveSessionId(null);
    }
  };

  const handleClearAll = () => {
    if (currentUser) {
      setSessions([]);
      setActiveSessionId(null);
      localStorage.removeItem(`oxer-mini-sessions-${currentUser}`);
    }
    setShowClearAllDialog(false);
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || !activeSession || isLoading) return;

    const userMsg: Message = {
      id: Math.random().toString(36).substring(2, 9),
      role: 'user',
      text: input.trim(),
      timestamp: Date.now(),
    };

    const newMessages = [...activeSession.messages, userMsg];
    
    // Auto-generate title for first message
    let title = activeSession.title;
    if (activeSession.messages.length === 0) {
      title = userMsg.text.slice(0, 30) + (userMsg.text.length > 30 ? '...' : '');
    }

    setSessions(prev => prev.map(s => 
      s.id === activeSession.id 
        ? { ...s, title, messages: newMessages, updatedAt: Date.now() }
        : s
    ));
    setInput('');
    setIsLoading(true);

    try {
      // Send history (excluding the very new user message we just appended, or include it and server uses history as full context? Wait, our server expects history and a new message).
      // Actually, server expects `history` (previous messages) and `message` (new string).
      const historyToSend = activeSession.messages.map(m => ({
        role: m.role,
        text: m.text
      }));

      let finalMessage = userMsg.text;
      if (activeSession.isProject && activeSession.projectGoal) {
        finalMessage = `[System Context: The user's ultimate goal for this conversation is: "${activeSession.projectGoal}". Ensure all advice strictly aligns with achieving this goal.]\n\nUser query: ${userMsg.text}`;
      }

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history: historyToSend, message: finalMessage })
      });

      if (!res.ok) {
        throw new Error('Failed to communicate with AI');
      }

      const data = await res.json();
      
      const aiMsg: Message = {
        id: Math.random().toString(36).substring(2, 9),
        role: 'model',
        text: data.text,
        timestamp: Date.now(),
      };

      setSessions(prev => prev.map(s => 
        s.id === activeSession.id 
          ? { ...s, messages: [...s.messages, aiMsg], updatedAt: Date.now() }
          : s
      ));
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: Math.random().toString(36).substring(2, 9),
        role: 'model',
        text: 'Sorry, I encountered an error. Please try again.',
        timestamp: Date.now(),
      };
      setSessions(prev => prev.map(s => 
        s.id === activeSession.id 
          ? { ...s, messages: [...s.messages, errorMsg], updatedAt: Date.now() }
          : s
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSaveTitle = (id: string) => {
    if (editingTitle.trim()) {
      setSessions(prev => prev.map(s => 
        s.id === id ? { ...s, title: editingTitle.trim() } : s
      ));
    }
    setEditingSessionId(null);
  };

  const handleLogin = (username: string) => {
    try {
      localStorage.setItem('oxer-mini-user', username);
    } catch (e) {}
    setCurrentUser(username);
    setShowWelcome(true);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('oxer-mini-user');
    } catch (e) {}
    setCurrentUser(null);
  };

  if (!currentUser) {
    return <Auth onLogin={handleLogin} />;
  }

  if (showWelcome) {
    return <Welcome username={currentUser} onComplete={() => setShowWelcome(false)} />;
  }

  return (
    <div className="flex h-screen bg-zinc-950 overflow-hidden font-sans text-zinc-300 w-full relative">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar / Memory Panel */}
      <div className={`fixed inset-y-0 left-0 w-72 md:w-80 bg-zinc-900 border-r border-zinc-800 flex flex-col z-50 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
        sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      }`}>
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900 sticky top-0 z-10">
          <div className="flex items-center gap-2 text-zinc-100">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <h1 className="font-display font-semibold tracking-wide truncate">Oxer Mini</h1>
          </div>
          <button onClick={handleLogout} className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-full transition-colors" title="Sign out">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin">
          <div className="flex items-center justify-between px-3 pb-2 pt-2">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Recent Chats
            </span>
            {sessions.length > 0 && (
              <button
                onClick={() => setShowClearAllDialog(true)}
                className="text-xs text-zinc-500 hover:text-red-400 transition-colors"
                title="Clear all chats"
              >
                Clear All
              </button>
            )}
          </div>
          <AnimatePresence initial={false}>
            {sessions.map(session => (
              <motion.div
                key={session.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div
                  onClick={() => {
                    if (editingSessionId !== session.id) {
                      setActiveSessionId(session.id);
                      if (window.innerWidth < 768) setSidebarOpen(false);
                    }
                  }}
                  className={`group flex items-center justify-between px-4 py-3.5 mb-1 rounded-2xl cursor-pointer transition-all ${
                    activeSessionId === session.id
                      ? 'bg-indigo-500/15 text-indigo-200 shadow-sm border border-indigo-500/20'
                      : 'hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-200 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden flex-1">
                    {session.isProject ? (
                      <Target className={`w-4 h-4 shrink-0 ${activeSessionId === session.id ? 'text-indigo-400' : 'text-emerald-500'}`} />
                    ) : (
                      <MessageSquare className={`w-4 h-4 shrink-0 ${activeSessionId === session.id ? 'text-indigo-400' : ''}`} />
                    )}
                    {editingSessionId === session.id ? (
                      <input
                        autoFocus
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onBlur={() => handleSaveTitle(session.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveTitle(session.id);
                          if (e.key === 'Escape') setEditingSessionId(null);
                        }}
                        className="flex-1 bg-transparent border-none outline-none text-sm text-indigo-100 focus:ring-0 p-0 m-0 w-full"
                      />
                    ) : (
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="text-[15px] truncate select-none font-medium">{session.title}</span>
                        {session.updatedAt && (
                          <span className="text-[10px] text-zinc-500 opacity-60">
                            {new Date(session.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingSessionId(session.id);
                        setEditingTitle(session.title);
                      }}
                      className="p-1.5 hover:bg-zinc-700/80 rounded-full transition-all active:scale-90 shrink-0"
                      title="Rename Chat"
                    >
                      <Pencil className="w-4 h-4 text-zinc-500 hover:text-indigo-400" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteChat(session.id, e)}
                      className="p-1.5 hover:bg-zinc-700/80 rounded-full transition-all active:scale-90 shrink-0"
                      title="Delete Chat"
                    >
                      <Trash2 className="w-4 h-4 text-zinc-500 hover:text-red-400" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Floating Action Button (New Chat) in Sidebar */}
        <div className="p-4 bg-zinc-900 border-t border-zinc-800 sticky bottom-0 flex flex-col gap-2">
          <button
            onClick={handleNewChat}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow-lg active:scale-[0.98]"
          >
            <Plus className="w-5 h-5" />
            <span className="text-[14px] font-medium">New Chat</span>
          </button>
          <button
            onClick={() => setShowProjectDialog(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 hover:border-emerald-500/50 rounded-xl transition-all shadow-lg active:scale-[0.98]"
          >
            <Target className="w-5 h-5" />
            <span className="text-[14px] font-medium">Create Project</span>
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-zinc-950 relative w-full h-full">
        <header className="h-16 flex items-center px-2 md:px-6 border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-md shrink-0 z-10 sticky top-0 shadow-sm">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-3 mr-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-full transition-colors active:bg-zinc-700"
          >
            <motion.div
              initial={false}
              animate={{ rotate: sidebarOpen ? 90 : 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="flex items-center justify-center"
            >
              {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </motion.div>
          </button>
          
          {/* Back button equivalent on mobile if we were deep navigating, but menu works */}
          <div className="flex items-center gap-3 overflow-hidden flex-1">
            <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
               {activeSession?.isProject ? (
                 <Target className="w-5 h-5 text-emerald-400" />
               ) : (
                 <Sparkles className="w-5 h-5 text-indigo-400" />
               )}
            </div>
            <div className="flex flex-col truncate">
               <h2 className="text-[16px] font-semibold text-zinc-100 truncate tracking-tight">
                 {activeSession?.title || 'Oxer Mini'}
               </h2>
               <span className="text-[12px] text-zinc-500">{activeSession?.isProject ? 'Project Focus Mode' : 'Premium AI Companion'}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2 ml-auto">
            <button 
              onClick={() => setAutoScroll(!autoScroll)}
              className={`p-2 rounded-full transition-colors active:scale-95 ${
                autoScroll 
                  ? 'text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20' 
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'
              }`}
              title={autoScroll ? "Auto-scroll: ON" : "Auto-scroll: OFF"}
            >
              <ArrowDownToLine className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setShowAlarmDialog(true)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors active:scale-95 ${
                alarmActive 
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' 
                  : 'text-zinc-400 hover:text-indigo-400 hover:bg-zinc-800'
              }`}
              title="Set Focus Alarm"
            >
              <AlarmClock className={`w-4 h-4 ${alarmActive ? 'animate-pulse text-indigo-400' : ''}`} />
              {alarmActive && (
                <span className="text-xs font-mono font-medium">
                  {Math.floor(remainingSeconds / 60)}:{(remainingSeconds % 60).toString().padStart(2, '0')}
                </span>
              )}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-6 md:p-6 flex flex-col gap-6 scrollbar-thin scroll-smooth">
          {activeSession?.messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-4 relative">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-indigo-600/5 rounded-full blur-[100px] pointer-events-none" />
              
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="relative z-10 flex flex-col items-center"
              >
                <div className="relative group mb-8">
                  <div className="absolute inset-0 bg-indigo-500 rounded-[32px] blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500" />
                  <div className="relative w-24 h-24 bg-zinc-900/80 backdrop-blur-xl rounded-[32px] flex items-center justify-center border border-zinc-700/50 shadow-2xl overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-transparent opacity-50" />
                    <Bot className="w-12 h-12 text-indigo-400 drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
                  </div>
                </div>
                
                <h3 className="text-3xl font-display font-semibold text-zinc-100 mb-6 tracking-tight">
                  Ready to focus, <span className="text-indigo-400">{currentUser}</span>?
                </h3>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentMotivation}
                    initial={{ opacity: 0, y: 10, filter: 'blur(10px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -10, filter: 'blur(10px)' }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="mb-8 px-6 py-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 max-w-md relative overflow-hidden group"
                  >
                    <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500 rounded-l-2xl" />
                    <p className="text-indigo-200/90 font-medium italic text-[15px] leading-relaxed">
                      "{currentMotivation}"
                    </p>
                  </motion.div>
                </AnimatePresence>
                
                <p className="text-zinc-400 max-w-md text-[15px] leading-relaxed mb-8">
                  I am Oxer Mini, your strict academic guardian. Drop your study questions, and let's get to work. No idle chat allowed.
                </p>

                <div className="flex flex-wrap justify-center gap-3 max-w-lg">
                  {['Explain a complex topic', 'Help me revise for tomorrow', 'Create a study schedule'].map((suggestion, i) => (
                    <button
                      key={i}
                      onClick={() => setInput(suggestion)}
                      className="px-4 py-2 rounded-xl bg-zinc-900/50 hover:bg-indigo-500/10 border border-zinc-800 hover:border-indigo-500/30 text-sm text-zinc-300 hover:text-indigo-300 transition-all active:scale-95"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </motion.div>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {activeSession?.messages.map(msg => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex gap-3 max-w-3xl w-full mx-auto ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div className={`px-5 py-3.5 text-[15px] leading-relaxed shadow-sm max-w-[85%] relative group/msg ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600 text-white rounded-[24px] rounded-br-[4px]' 
                      : 'bg-zinc-800/80 border border-zinc-700/50 text-zinc-100 rounded-[24px] rounded-tl-[4px] pr-10 min-h-[52px]'
                  }`}>
                    {msg.role === 'user' ? (
                      msg.text.split('\n').map((line, i) => (
                        <React.Fragment key={i}>
                          {line}
                          {i !== msg.text.split('\n').length - 1 && <br />}
                        </React.Fragment>
                      ))
                    ) : (
                      <>
                        <CopyButton text={msg.text} />
                        <div className="markdown-body">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.text}
                          </ReactMarkdown>
                        </div>
                      </>
                    )}
                    {msg.timestamp && (
                      <div className={`text-[10px] mt-1.5 font-medium opacity-50 ${msg.role === 'user' ? 'text-indigo-100 text-right' : 'text-zinc-400'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}

          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="flex gap-3 max-w-3xl w-full mx-auto"
            >
              <div className="px-5 py-4 bg-zinc-800/80 border border-zinc-700/50 rounded-[24px] rounded-tl-[4px] flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" />
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} className="h-4" />
        </div>

        {/* Input Area */}
        <div className="p-3 md:p-4 bg-zinc-950/80 backdrop-blur-md border-t border-zinc-800/50 shrink-0 sticky bottom-0 z-20">
          <div className="max-w-3xl mx-auto relative flex items-end gap-2 bg-zinc-900 border border-zinc-700/80 rounded-[32px] pl-5 pr-2 py-2 focus-within:ring-2 focus-within:ring-indigo-500/50 focus-within:border-indigo-500/50 transition-all shadow-sm">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message Oxer Mini..."
              disabled={isLoading || !activeSession}
              rows={1}
              className="w-full bg-transparent text-zinc-100 placeholder:text-zinc-500 focus:outline-none resize-none overflow-y-auto disabled:opacity-50 py-3 text-[15px] scrollbar-thin self-center"
              style={{
                minHeight: '48px',
                maxHeight: '120px'
              }}
              ref={(el) => {
                if (el) {
                  el.style.height = '48px';
                  const scrollHeight = el.scrollHeight;
                  el.style.height = `${Math.min(Math.max(scrollHeight, 48), 120)}px`;
                }
              }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading || !activeSession}
              className="w-12 h-12 rounded-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white flex items-center justify-center shrink-0 transition-all active:scale-[0.95]"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-1" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showClearAllDialog && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowClearAllDialog(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl p-6 w-full max-w-sm relative z-10"
            >
              <h2 className="text-xl font-semibold text-zinc-100 mb-2">Clear all chats?</h2>
              <p className="text-zinc-400 text-sm mb-6">
                This will permanently delete all your chat sessions. This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowClearAllDialog(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleClearAll}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-red-600 hover:bg-red-500 transition-colors"
                >
                  Clear All
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {showProjectDialog && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowProjectDialog(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl p-6 w-full max-w-md relative z-10"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                  <Target className="w-5 h-5 text-emerald-400" />
                </div>
                <h2 className="text-xl font-semibold text-zinc-100">Create Project Focus</h2>
              </div>
              <p className="text-zinc-400 text-sm mb-4">
                Define a goal. I will create a dedicated session focused entirely on helping you achieve this specific objective.
              </p>
              <input
                autoFocus
                value={projectGoal}
                onChange={(e) => setProjectGoal(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreateProject();
                }}
                placeholder="e.g. Build a landing page, Study for midterms..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 text-[15px] focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 mb-6 placeholder-zinc-600"
              />
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowProjectDialog(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateProject}
                  disabled={!projectGoal.trim()}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/50 disabled:text-emerald-200/50 transition-colors"
                >
                  Create Project
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {showAlarmDialog && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowAlarmDialog(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl p-6 w-full max-w-sm relative z-10"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
                  <AlarmClock className={`w-5 h-5 text-indigo-400 ${alarmActive ? 'animate-pulse' : ''}`} />
                </div>
                <h2 className="text-xl font-semibold text-zinc-100">
                  {alarmActive ? 'Focus Timer Active' : 'Set Focus Timer'}
                </h2>
              </div>
              <p className="text-zinc-400 text-sm mb-4">
                {alarmActive 
                  ? 'Your timer is currently running. You can stop it below.'
                  : 'Set an alarm to remind you to take a break or stay focused.'}
              </p>
              {!alarmActive && (
                <div className="flex items-center gap-3 mb-6">
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={alarmTime}
                    onChange={(e) => setAlarmTime(e.target.value)}
                    className="w-20 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 text-center text-[15px] focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50"
                  />
                  <span className="text-zinc-400 text-[15px]">minutes</span>
                </div>
              )}
              <div className="flex justify-end gap-3 mt-4">
                <button
                  onClick={() => setShowAlarmDialog(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
                >
                  Cancel
                </button>
                {alarmActive ? (
                  <button
                    onClick={() => {
                      setAlarmActive(false);
                      setRemainingSeconds(0);
                      setShowAlarmDialog(false);
                    }}
                    className="px-4 py-2 rounded-xl text-sm font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20 transition-colors"
                  >
                    Stop Timer
                  </button>
                ) : (
                  <button
                    onClick={handleStartAlarm}
                    className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
                  >
                    Set Alarm
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}

        {alarmDone && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setAlarmDone(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-zinc-900 border border-indigo-500/30 rounded-3xl shadow-2xl p-8 w-full max-w-sm relative z-10 flex flex-col items-center text-center"
            >
              <div className="w-20 h-20 bg-indigo-500/20 rounded-full flex items-center justify-center mb-6 animate-pulse">
                <AlarmClock className="w-10 h-10 text-indigo-400" />
              </div>
              <h2 className="text-2xl font-bold text-zinc-100 mb-2">Time's Up!</h2>
              <p className="text-zinc-400 mb-8">Your focus session has ended. Take a break!</p>
              <button
                onClick={() => setAlarmDone(false)}
                className="w-full px-4 py-3 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors active:scale-95"
              >
                Dismiss
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
