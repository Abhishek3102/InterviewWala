"use client"

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Calendar, Clock, PlayCircle, StopCircle, ArrowLeft, Mic, Brain, ShieldCheck, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

const BACKEND_URL = "http://localhost:8000";

interface Interaction {
  question: string;
  user_text: string;
  ai_audio_url: string;
  user_audio_url: string;
  timestamp: string;
}

interface Session {
  session_id: string;
  date: string;
  timestamp: string;
  interactions: Interaction[];
  report?: any;
}

export default function HistoryPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTabs, setActiveTabs] = useState<Record<string, 'qa' | 'report'>>({});

  // Audio state
  const [playingAudio, setPlayingAudio] = useState<HTMLAudioElement | null>(null);
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem("cipher_token");
      if (!token) {
        window.location.href = "/";
        return;
      }
      
      const res = await fetch(`${BACKEND_URL}/history`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      
      if (!res.ok) throw new Error("Failed to fetch history");
      
      const data = await res.json();
      setSessions(data);
      
      // Auto-select the most recent session date
      if (data && data.length > 0) {
        const mostRecentDate = data[0].date;
        setSelectedDateStr(mostRecentDate);
        setCurrentDate(new Date(mostRecentDate));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const firstDay = getFirstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  // Map dates to sessions
  const sessionDates = new Set(sessions.map(s => s.date));
  const selectedSessions = sessions.filter(s => s.date === selectedDateStr);

  const handleDayClick = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    if (sessionDates.has(dateStr)) {
      setSelectedDateStr(dateStr);
    } else {
      setSelectedDateStr(null);
    }
  };

  const playAudio = (url: string) => {
    if (!url) return;
    
    if (playingAudio) {
      playingAudio.pause();
      playingAudio.currentTime = 0;
    }

    if (playingUrl === url) {
      setPlayingUrl(null);
      setPlayingAudio(null);
      return;
    }

    const audio = new Audio(url);
    audio.onended = () => {
      setPlayingUrl(null);
      setPlayingAudio(null);
    };
    audio.play();
    setPlayingAudio(audio);
    setPlayingUrl(url);
  };

  return (
    <div className="min-h-screen bg-[#050816] text-slate-50 font-inter p-6 md:p-12 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button variant="ghost" className="text-slate-400 hover:text-white hover:bg-white/10 rounded-full w-10 h-10 p-0">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold font-sora tracking-tight text-white flex items-center gap-3">
            <Calendar className="w-8 h-8 text-blue-500" />
            Interview History
          </h1>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Calendar Section */}
            <Card className="bg-white/5 border-white/10 backdrop-blur-xl col-span-1 h-fit">
              <CardHeader className="border-b border-white/5 pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl text-white font-sora">
                    {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button variant="ghost" onClick={prevMonth} className="p-2 h-8 w-8 hover:bg-white/10 text-white"><ChevronLeft className="w-4 h-4" /></Button>
                    <Button variant="ghost" onClick={nextMonth} className="p-2 h-8 w-8 hover:bg-white/10 text-white"><ChevronRight className="w-4 h-4" /></Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-7 gap-1 text-center mb-4 text-sm font-medium text-slate-400">
                  {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => <div key={day}>{day}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const hasSession = sessionDates.has(dateStr);
                    const isSelected = selectedDateStr === dateStr;

                    return (
                      <motion.button
                        key={day}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleDayClick(day)}
                        className={`
                          w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all
                          ${isSelected ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.6)]' : 
                            hasSession ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30 hover:bg-blue-500/40' : 
                            'text-slate-300 hover:bg-white/10'}
                        `}
                      >
                        {day}
                      </motion.button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Sessions Section */}
            <div className="col-span-1 lg:col-span-2 space-y-6">
              <AnimatePresence mode="wait">
                {selectedDateStr ? (
                  selectedSessions.length > 0 ? (
                    <motion.div
                      key={selectedDateStr}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      <h2 className="text-2xl font-bold text-white mb-6 font-sora">
                        Sessions for {new Date(selectedDateStr).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                      </h2>
                      {selectedSessions.map((session, sIdx) => {
                        const activeTab = activeTabs[session.session_id] || 'qa';
                        const report = session.report;
                        
                        return (
                        <Card key={session.session_id} className="bg-white/5 border-white/10 backdrop-blur-xl overflow-hidden">
                          <div className="bg-blue-600/20 px-6 py-3 border-b border-blue-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center justify-between w-full md:w-auto">
                              <span className="font-semibold text-blue-300 flex items-center gap-2">
                                <Clock className="w-4 h-4" /> 
                                {new Date(session.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              <span className="text-xs text-slate-400 font-mono opacity-60 md:ml-4">ID: {session.session_id.substring(0,8)}</span>
                            </div>
                            
                            {report && (
                              <div className="flex bg-black/20 p-1 rounded-lg">
                                <button 
                                  onClick={() => setActiveTabs(prev => ({ ...prev, [session.session_id]: 'qa' }))}
                                  className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${activeTab === 'qa' ? 'bg-blue-500 text-white' : 'text-slate-400 hover:text-white'}`}
                                >
                                  Q&A History
                                </button>
                                <button 
                                  onClick={() => setActiveTabs(prev => ({ ...prev, [session.session_id]: 'report' }))}
                                  className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors flex items-center gap-2 ${activeTab === 'report' ? 'bg-purple-500 text-white' : 'text-slate-400 hover:text-white'}`}
                                >
                                  Final AI Assessment
                                </button>
                              </div>
                            )}
                          </div>
                          <CardContent className="p-0">
                            {activeTab === 'qa' ? (
                              <div>
                                {session.interactions.map((interaction, iIdx) => (
                                  <div key={iIdx} className="p-6 border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors">
                                    {/* AI Question */}
                                    <div className="mb-6">
                                      <div className="flex items-start gap-4">
                                        <div className="bg-purple-500/20 p-2 rounded-full border border-purple-500/30 mt-1 shrink-0">
                                          <img src="/ai-avatar.png" alt="AI" className="w-5 h-5 opacity-80" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement!.innerHTML = '🤖'; }} />
                                        </div>
                                        <div className="flex-1">
                                          <h4 className="text-sm font-medium text-purple-400 mb-1">AI Interviewer</h4>
                                          <p className="text-slate-200 text-sm leading-relaxed">{interaction.question}</p>
                                          
                                          {interaction.ai_audio_url && (
                                            <Button 
                                              variant="ghost" 
                                              size="sm" 
                                              className={`mt-2 ${playingUrl === interaction.ai_audio_url ? 'text-blue-400 bg-blue-500/10' : 'text-slate-400 hover:text-blue-300 hover:bg-white/5'}`}
                                              onClick={() => playAudio(interaction.ai_audio_url)}
                                            >
                                              {playingUrl === interaction.ai_audio_url ? <StopCircle className="w-4 h-4 mr-2 animate-pulse" /> : <PlayCircle className="w-4 h-4 mr-2" />}
                                              {playingUrl === interaction.ai_audio_url ? 'Playing Question...' : 'Listen to Question'}
                                            </Button>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {/* User Answer */}
                                    <div className="flex items-start gap-4 pl-8 md:pl-12">
                                      <div className="bg-blue-500/20 p-2 rounded-full border border-blue-500/30 mt-1 shrink-0">
                                        <Mic className="w-5 h-5 text-blue-400" />
                                      </div>
                                      <div className="flex-1 bg-black/20 rounded-xl p-4 border border-white/5 relative">
                                        <h4 className="text-sm font-medium text-blue-400 mb-2">Your Answer</h4>
                                        {interaction.user_text ? (
                                          <p className="text-slate-300 text-sm leading-relaxed italic">"{interaction.user_text}"</p>
                                        ) : (
                                          <p className="text-slate-500 text-sm italic">No text response recorded.</p>
                                        )}

                                        {interaction.user_audio_url && (
                                          <Button 
                                            variant="ghost" 
                                            size="sm" 
                                            className={`mt-3 border border-white/5 ${playingUrl === interaction.user_audio_url ? 'text-blue-400 bg-blue-500/10' : 'text-slate-400 bg-white/5 hover:text-white hover:bg-white/10'}`}
                                            onClick={() => playAudio(interaction.user_audio_url)}
                                          >
                                            {playingUrl === interaction.user_audio_url ? <StopCircle className="w-4 h-4 mr-2 animate-pulse" /> : <PlayCircle className="w-4 h-4 mr-2" />}
                                            {playingUrl === interaction.user_audio_url ? 'Playing Answer...' : 'Listen to Answer'}
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="p-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div className="bg-black/20 border border-white/5 rounded-xl p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                      <Brain className="text-blue-400" />
                                      <h3 className="font-semibold text-white">Technical Review</h3>
                                    </div>
                                    <div className="space-y-3">
                                      {Object.entries(report?.technical_skills || {}).map(([skill, level]: any) => (
                                        <div key={skill} className="flex justify-between items-center">
                                          <span className="text-slate-400 text-sm">{skill}</span>
                                          <span className="text-white text-sm font-medium">{level}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                  
                                  <div className="bg-black/20 border border-white/5 rounded-xl p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                      <UserIcon className="text-purple-400" />
                                      <h3 className="font-semibold text-white">Behavioral Review</h3>
                                    </div>
                                    <p className="text-slate-300 text-sm leading-relaxed mb-4">{report?.behavioral}</p>
                                    <p className="text-slate-400 text-xs italic">{report?.communication}</p>
                                  </div>
                                </div>
                                
                                <div className="mt-6 flex flex-col md:flex-row gap-6">
                                  <div className="bg-black/20 border border-white/5 rounded-xl p-6 flex-1">
                                    <div className="flex items-center gap-3 mb-4">
                                      <ShieldCheck className="text-emerald-400" />
                                      <h3 className="font-semibold text-white">Integrity & Voice</h3>
                                    </div>
                                    <p className="text-slate-300 text-sm leading-relaxed mb-4">{report?.integrity_monitoring}</p>
                                    <div className="bg-white/5 rounded-lg p-3 flex justify-between items-center">
                                      <span className="text-slate-400 text-sm">Confidence Score</span>
                                      <span className="text-emerald-400 font-bold">{report?.overall_confidence}</span>
                                    </div>
                                  </div>
                                  
                                  <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-white/10 rounded-xl p-6 flex-1 flex flex-col justify-center items-center text-center">
                                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Hiring Decision</h3>
                                    <p className="text-2xl font-bold text-white font-sora">{report?.hiring_recommendation}</p>
                                  </div>
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      )})}
                    </motion.div>
                  ) : null
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center h-full min-h-[300px] text-center bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm"
                  >
                    <Calendar className="w-16 h-16 text-slate-600 mb-4" />
                    <h3 className="text-xl font-medium text-slate-300">Select a Date</h3>
                    <p className="text-slate-500 mt-2 max-w-sm">
                      Click on a highlighted date in the calendar to view your interview sessions from that day.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
