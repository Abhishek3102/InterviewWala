"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { AlertBadge } from "@/components/ui/AlertBadge";
import { Mic, Square, Send, Loader2, Volume2 } from "lucide-react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

const API_URL = "http://localhost:5000";

export default function InterviewPage() {
  const [question, setQuestion] = useState<string>("Initializing interview...");
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const [alerts, setAlerts] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [userResponseText, setUserResponseText] = useState("");

  const videoRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    startInterview();
  }, []);

  const startInterview = async () => {
    try {
      const res = await axios.post(`${API_URL}/start_interview`);
      setQuestion(res.data.question);
      setInterviewStarted(true);
    } catch (error) {
      console.error("Error starting interview:", error);
      setQuestion("Failed to start interview. Please check backend connection.");
    }
  };

  const streamRef = useRef<MediaStream | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      
      recorder.ondataavailable = (e: BlobEvent) => {
        if (e.data.size > 0) {
          setAudioChunks((prev) => [...prev, e.data]);
        }
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      setAudioChunks([]); // Clear previous chunks
    } catch (error) {
      console.error("Error accessing microphone:", error);
      alert("Microphone access required.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
      // Stop all tracks
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    }
  };

  const submitResponse = async () => {
    if (audioChunks.length === 0 && !userResponseText) {
      alert("Please record an answer or type one.");
      return;
    }

    setLoading(true);
    const audioBlob = new Blob(audioChunks, { type: "audio/wav" });
    const formData = new FormData();
    formData.append("audio_response", audioBlob, "response.wav");
    // formData.append("text_response", userResponseText); // Optional text fallback

    try {
      const res = await axios.post(`${API_URL}/submit_response`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.message && res.data.message.includes("terminated")) {
        alert(res.data.message);
        window.location.href = "/";
        return;
      }

      setQuestion(res.data.question);
      if (res.data.alerts) {
        setAlerts(res.data.alerts);
      }
      
      // Clear previous state
      setAudioChunks([]);
      setUserResponseText("");
      
    } catch (error) {
      console.error("Error submitting response:", error);
      alert("Failed to submit response.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-dark-bg text-white p-4 md:p-8 flex flex-col items-center">
      {/* Header */}
      <header className="w-full max-w-6xl flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Interview Room
        </h1>
        <div className="flex gap-2">
           <AnimatePresence>
            {alerts.map((alert, idx) => (
              <AlertBadge key={idx} message={alert} />
            ))}
          </AnimatePresence>
        </div>
      </header>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Video Feed */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="overflow-hidden border-primary/20 shadow-2xl shadow-primary/10 relative aspect-video bg-black">
             {interviewStarted ? (
                <img
                  ref={videoRef}
                  src={`${API_URL}/video_feed`}
                  alt="Video Feed"
                  className="w-full h-full object-cover"
                />
             ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-500">
                    <Loader2 className="w-10 h-10 animate-spin" />
                </div>
             )}
             
             {/* Overlay for Recording Status */}
             {isRecording && (
                <div className="absolute top-4 right-4 flex items-center gap-2 bg-red-500/80 text-white px-3 py-1 rounded-full animate-pulse">
                    <div className="w-2 h-2 bg-white rounded-full" />
                    <span className="text-xs font-bold uppercase">Recording</span>
                </div>
             )}
          </Card>

          {/* Controls */}
          <div className="flex justify-center gap-4">
            {!isRecording ? (
              <Button
                size="lg"
                variant="default"
                className="rounded-full w-16 h-16 p-0 bg-red-500 hover:bg-red-600 shadow-red-500/30"
                onClick={startRecording}
                disabled={loading}
              >
                <Mic className="w-6 h-6" />
              </Button>
            ) : (
              <Button
                size="lg"
                variant="outline"
                className="rounded-full w-16 h-16 p-0 border-red-500 text-red-500 hover:bg-red-500/10"
                onClick={stopRecording}
              >
                <Square className="w-6 h-6 fill-current" />
              </Button>
            )}

            <Button
              size="lg"
              variant="gradient"
              className="rounded-full px-8"
              onClick={submitResponse}
              disabled={loading || (audioChunks.length === 0 && !userResponseText)}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 mr-2" />}
              Submit Answer
            </Button>
          </div>
        </div>

        {/* Right Column: Question & Status */}
        <div className="space-y-6">
          <Card className="glass h-full border-white/10">
            <CardContent className="p-6 flex flex-col h-full justify-between">
              <div>
                <h2 className="text-sm uppercase tracking-widest text-gray-400 mb-4 font-semibold">
                  Current Question
                </h2>
                <motion.div
                  key={question}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xl md:text-2xl font-medium leading-relaxed"
                >
                  "{question}"
                </motion.div>
              </div>

              <div className="mt-12 pt-8 border-t border-white/10">
                 <div className="flex items-center gap-3 text-primary">
                    <Volume2 className="w-5 h-5" />
                    <span className="text-sm font-medium">AI Interviewer Active</span>
                 </div>
                 <p className="text-xs text-gray-500 mt-2">
                    Listen carefully to the question. Your response is monitored for quality and integrity.
                 </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
