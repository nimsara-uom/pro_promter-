import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, FlipHorizontal, Edit3, Check, X, Maximize, Minimize, Settings, Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(50);
  const [fontSize, setFontSize] = useState(38);
  const [isMirrorMode, setIsMirrorMode] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [speechText, setSpeechText] = useState('Paste your speech using the ✎ Edit Speech button above, then press ▶ Play to begin.');
  const [tempText, setTempText] = useState('');
  const [scrollPos, setScrollPos] = useState(0);
  const [status, setStatus] = useState('PAUSED');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);

  const scrollRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(null);
  const lastTimeRef = useRef<number>(null);
  const currentYRef = useRef(0);

  // Load from localStorage on mount
  useEffect(() => {
    const savedText = localStorage.getItem('prompter_text');
    const savedSpeed = localStorage.getItem('prompter_speed');
    const savedSize = localStorage.getItem('prompter_size');
    if (savedText) {
      setSpeechText(savedText);
      setTempText(savedText);
    }
    if (savedSpeed) setSpeed(Number(savedSpeed));
    if (savedSize) setFontSize(Number(savedSize));
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem('prompter_text', speechText);
    localStorage.setItem('prompter_speed', speed.toString());
    localStorage.setItem('prompter_size', fontSize.toString());
  }, [speechText, speed, fontSize]);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const getMaxScroll = useCallback(() => {
    if (!scrollRef.current || !stageRef.current) return 0;
    return scrollRef.current.scrollHeight - stageRef.current.clientHeight;
  }, []);

  const animate = useCallback((time: number) => {
    if (lastTimeRef.current !== undefined) {
      const deltaTime = (time - lastTimeRef.current) / 1000;
      currentYRef.current += speed * deltaTime;
      setElapsedTime(prev => prev + deltaTime);

      const max = getMaxScroll();
      if (currentYRef.current >= max) {
        currentYRef.current = max;
        setIsPlaying(false);
        setStatus('DONE');
      } else {
        setScrollPos(currentYRef.current);
        requestRef.current = requestAnimationFrame(animate);
      }
    }
    lastTimeRef.current = time;
  }, [speed, getMaxScroll]);

  useEffect(() => {
    if (isPlaying) {
      lastTimeRef.current = performance.now();
      requestRef.current = requestAnimationFrame(animate);
      setStatus('PLAYING');
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (status !== 'DONE') setStatus('PAUSED');
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying, animate, status]);

  const handleTogglePlay = () => {
    if (status === 'DONE') {
      handleReset();
    }
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setIsPlaying(false);
    currentYRef.current = 0;
    setScrollPos(0);
    setElapsedTime(0);
    setStatus('PAUSED');
  };

  const handleApplySpeech = () => {
    if (tempText.trim()) {
      setSpeechText(tempText);
      handleReset();
    }
    setIsEditMode(false);
  };

  const handleManualScroll = (delta: number) => {
    const max = getMaxScroll();
    currentYRef.current = Math.max(0, Math.min(max, currentYRef.current + delta));
    setScrollPos(currentYRef.current);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditMode) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      }
      if (e.code === 'ArrowUp') {
        e.preventDefault();
        handleManualScroll(-80);
      }
      if (e.code === 'ArrowDown') {
        e.preventDefault();
        handleManualScroll(80);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEditMode, isPlaying, status]);

  const progress = getMaxScroll() > 0 ? (scrollPos / getMaxScroll()) * 100 : 0;

  return (
    <div className={`flex flex-col h-screen bg-[#0a0a0a] text-[#f0ead6] font-serif selection:bg-[#e8c96d] selection:text-black ${isMirrorMode ? 'mirror-mode' : ''}`}>
      {/* Header */}
      <header className="relative flex items-center justify-between px-4 md:px-6 py-4 bg-[#141414]/80 backdrop-blur-xl border-b border-[#2a2a2a] shrink-0 z-50">
        <div className="flex items-center gap-6">
          <div className="font-serif italic text-lg sm:text-xl tracking-tighter text-[#e8c96d] select-none">
            Toastiee
          </div>
          <div className="flex items-center gap-4">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleTogglePlay}
              className={`flex items-center justify-center gap-2 h-10 px-5 rounded-full border border-[#444] font-mono text-xs tracking-wider uppercase transition-all hover:border-[#e8c96d] hover:text-[#e8c96d] ${isPlaying ? 'bg-[#e8c96d] text-black border-[#e8c96d] font-bold shadow-[0_0_20px_rgba(232,201,109,0.4)]' : ''}`}
            >
              {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
              <span className="hidden sm:inline">{isPlaying ? 'Pause' : 'Play'}</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleReset}
              className="flex items-center justify-center h-10 w-10 sm:w-auto sm:px-5 rounded-full border border-[#444] font-mono text-xs tracking-wider uppercase transition-all hover:border-[#e8c96d] hover:text-[#e8c96d]"
              title="Reset"
            >
              <RotateCcw size={16} />
              <span className="hidden sm:inline">Reset</span>
            </motion.button>
          </div>
        </div>

        {/* Desktop Controls */}
        <div className="hidden md:flex items-center gap-8">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[10px] tracking-[0.15em] uppercase text-[#666] text-center">Speed: {speed}</span>
            <div className="flex items-center gap-3">
              <button onClick={() => setSpeed(Math.max(10, speed - 1))} className="text-[#666] hover:text-[#e8c96d] transition-colors"><Minus size={14} /></button>
              <input type="range" min="10" max="300" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-28 h-1" />
              <button onClick={() => setSpeed(Math.min(300, speed + 1))} className="text-[#666] hover:text-[#e8c96d] transition-colors"><Plus size={14} /></button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[10px] tracking-[0.15em] uppercase text-[#666] text-center">Size: {fontSize}px</span>
            <div className="flex items-center gap-3">
              <button onClick={() => setFontSize(Math.max(16, fontSize - 2))} className="text-[#666] hover:text-[#e8c96d] transition-colors"><Minus size={14} /></button>
              <input type="range" min="16" max="120" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-28 h-1" />
              <button onClick={() => setFontSize(Math.min(120, fontSize + 2))} className="text-[#666] hover:text-[#e8c96d] transition-colors"><Plus size={14} /></button>
            </div>
          </div>

          <div className="h-8 w-px bg-[#2a2a2a]" />

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMirrorMode(!isMirrorMode)}
              className={`flex items-center justify-center gap-2 px-5 py-2 rounded-full border border-[#444] font-mono text-xs tracking-wider uppercase transition-all hover:border-[#e8c96d] hover:text-[#e8c96d] ${isMirrorMode ? 'bg-[#e8c96d] text-black border-[#e8c96d] font-bold' : ''}`}
            >
              <FlipHorizontal size={14} />
              Mirror
            </button>

            <button
              onClick={toggleFullscreen}
              className={`flex items-center justify-center gap-2 px-5 py-2 rounded-full border border-[#444] font-mono text-xs tracking-wider uppercase transition-all hover:border-[#e8c96d] hover:text-[#e8c96d] ${isFullscreen ? 'bg-[#e8c96d] text-black border-[#e8c96d] font-bold' : ''}`}
            >
              {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
              {isFullscreen ? 'Exit' : 'Full'}
            </button>
          </div>

          <button
            onClick={() => { setTempText(speechText); setIsEditMode(true); }}
            className="flex items-center gap-2 px-5 py-2 rounded-full border border-[#444] font-mono text-xs tracking-wider uppercase transition-all hover:border-[#e8c96d] hover:text-[#e8c96d]"
          >
            <Edit3 size={14} />
            Edit
          </button>
        </div>

        {/* Mobile Buttons */}
        <div className="flex md:hidden items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => { setTempText(speechText); setIsEditMode(true); }}
            className="flex items-center justify-center h-10 w-10 rounded-full border border-[#444] text-[#f0ead6]"
          >
            <Edit3 size={18} />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className={`flex items-center justify-center h-10 w-10 rounded-full border border-[#444] transition-all ${isSettingsOpen ? 'bg-[#e8c96d] text-black border-[#e8c96d]' : 'text-[#f0ead6]'}`}
          >
            <Settings size={18} className={isSettingsOpen ? 'animate-spin-slow' : ''} />
          </motion.button>
        </div>
      </header>

      {/* Teleprompter Stage */}
      <main ref={stageRef} className="relative flex-1 overflow-hidden bg-[#0a0a0a]">
        <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-[#0a0a0a] to-transparent z-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#0a0a0a] to-transparent z-10 pointer-events-none" />
        <div className="absolute left-0 right-0 top-[42%] h-0.5 bg-[#e8c96d] opacity-20 z-5 pointer-events-none" />

        <div className="absolute right-0 top-0 bottom-0 w-1 bg-[#2a2a2a] z-20">
          <div className="w-full bg-[#e8c96d] transition-all duration-100 ease-linear" style={{ height: `${progress}%` }} />
        </div>

        <div
          ref={scrollRef}
          className="absolute left-0 right-0 px-8 md:px-[12vw] py-[60vh] will-change-transform"
          style={{ transform: `translateY(${-scrollPos}px)` }}
        >
          <div
            className={`text-center whitespace-pre-wrap leading-[1.8] transition-transform duration-300 ${isMirrorMode ? '[transform:scaleX(-1)]' : ''}`}
            style={{ fontSize: `${fontSize}px` }}
          >
            {speechText}
          </div>
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-[0.3em] text-[#444] z-20 uppercase">
          {status}
        </div>

        {/* Timer */}
        <div className="absolute bottom-6 left-8 font-mono text-xs tracking-[0.1em] text-[#e8c96d]/60 z-20">
          {Math.floor(elapsedTime / 60).toString().padStart(2, '0')}:
          {Math.floor(elapsedTime % 60).toString().padStart(2, '0')}
        </div>
      </main>

      {/* Edit Overlay */}
      <AnimatePresence>
        {isEditMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-md z-[100] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-[#141414] border border-[#2a2a2a] w-full max-w-3xl rounded-[2rem] overflow-hidden shadow-2xl"
            >
              <div className="p-8 flex flex-col gap-6">
                <div className="flex justify-between items-center">
                  <h3 className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#666]">Script Editor</h3>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => setTempText('')}
                      className="font-mono text-[10px] tracking-widest uppercase text-red-500/60 hover:text-red-500 transition-colors"
                    >
                      Clear Script
                    </button>
                    <button onClick={() => setIsEditMode(false)} className="text-[#666] hover:text-white transition-colors"><X size={24} /></button>
                  </div>
                </div>
                <textarea
                  value={tempText}
                  onChange={(e) => setTempText(e.target.value)}
                  placeholder="Paste your speech here..."
                  className="w-full h-80 bg-[#0a0a0a] border border-[#2a2a2a] text-[#f0ead6] font-mono text-sm p-6 rounded-2xl outline-none focus:border-[#e8c96d] resize-none leading-relaxed"
                />
                <button
                  onClick={handleApplySpeech}
                  className="w-full flex items-center justify-center gap-3 bg-[#e8c96d] text-black py-4 rounded-2xl font-mono text-xs tracking-[0.2em] uppercase font-bold hover:brightness-110 transition-all active:scale-[0.98]"
                >
                  <Check size={18} />
                  Update Teleprompter
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Settings Sheet */}
      <AnimatePresence>
        {isSettingsOpen && isMobile && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSettingsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 bg-[#141414] border-t border-[#2a2a2a] rounded-t-[2.5rem] z-[70] px-8 pt-2 pb-12 shadow-[0_-10px_50px_rgba(0,0,0,0.6)]"
            >
              <div className="w-16 h-1.5 bg-[#2a2a2a] rounded-full mx-auto my-6" />
              <div className="space-y-10 mt-4">
                <div className="space-y-5">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#666]">Scroll Speed</span>
                    <span className="font-mono text-base text-[#e8c96d] font-bold">{speed}</span>
                  </div>
                  <div className="flex items-center gap-6">
                    <button onClick={() => setSpeed(Math.max(10, speed - 5))} className="w-12 h-12 rounded-full bg-[#1a1a1a] flex items-center justify-center border border-[#2a2a2a] active:scale-90 transition-transform"><Minus size={20} /></button>
                    <input type="range" min="10" max="300" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="flex-1 h-2" />
                    <button onClick={() => setSpeed(Math.min(300, speed + 5))} className="w-12 h-12 rounded-full bg-[#1a1a1a] flex items-center justify-center border border-[#2a2a2a] active:scale-90 transition-transform"><Plus size={20} /></button>
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#666]">Font Size</span>
                    <span className="font-mono text-base text-[#e8c96d] font-bold">{fontSize}px</span>
                  </div>
                  <div className="flex items-center gap-6">
                    <button onClick={() => setFontSize(Math.max(16, fontSize - 4))} className="w-12 h-12 rounded-full bg-[#1a1a1a] flex items-center justify-center border border-[#2a2a2a] active:scale-90 transition-transform"><Minus size={20} /></button>
                    <input type="range" min="16" max="120" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="flex-1 h-2" />
                    <button onClick={() => setFontSize(Math.min(120, fontSize + 4))} className="w-12 h-12 rounded-full bg-[#1a1a1a] flex items-center justify-center border border-[#2a2a2a] active:scale-90 transition-transform"><Plus size={20} /></button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <button
                    onClick={() => setIsMirrorMode(!isMirrorMode)}
                    className={`flex flex-col items-center justify-center gap-3 py-6 rounded-3xl border transition-all ${isMirrorMode ? 'bg-[#e8c96d] text-black border-[#e8c96d] shadow-[0_0_20px_rgba(232,201,109,0.2)]' : 'bg-[#1a1a1a] border-[#2a2a2a] text-[#666]'}`}
                  >
                    <FlipHorizontal size={24} />
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em]">Mirror</span>
                  </button>
                  <button
                    onClick={toggleFullscreen}
                    className={`flex flex-col items-center justify-center gap-3 py-6 rounded-3xl border transition-all ${isFullscreen ? 'bg-[#e8c96d] text-black border-[#e8c96d] shadow-[0_0_20px_rgba(232,201,109,0.2)]' : 'bg-[#1a1a1a] border-[#2a2a2a] text-[#666]'}`}
                  >
                    {isFullscreen ? <Minimize size={24} /> : <Maximize size={24} />}
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em]">{isFullscreen ? 'Exit' : 'Full'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
        .mirror-mode .speech-text {
          transform: scaleX(-1);
        }
      `}} />
    </div>
  );
}
