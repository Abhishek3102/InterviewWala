"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Send, AlertTriangle, Play, Info } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { LandingPage } from "@/components/landing/LandingPage";
import { RoleSelector } from "@/components/interview/RoleSelector";
import { ResumeUpload } from "@/components/interview/ResumeUpload";
import { FinalReport } from "@/components/interview/FinalReport";
import { useVoiceAnalysis } from "@/hooks/useVoiceAnalysis";

type FlowState =
  | "landing"
  | "role_selection"
  | "resume_upload"
  | "interview"
  | "report";

// Backend URLs
const BACKEND_URL = "http://localhost:8000";
const API_URL = "/api";

// Cool Loading Screen Component
function StartingScreen() {
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050816] text-white">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center"
      >
        {/* Radar Spinner */}
        <div className="relative w-32 h-32 mb-12">
          <div className="absolute inset-0 rounded-full border-4 border-slate-800" />
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border-4 border-cyan-400 border-t-transparent"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-4xl font-bold font-sora text-cyan-400">
              {countdown}
            </span>
          </div>
          {/* Radar sweep effect */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full bg-gradient-to-t from-transparent to-cyan-500/20 origin-center"
            style={{ clipPath: "polygon(50% 50%, 50% 0, 100% 0, 100% 50%)" }}
          />
        </div>

        <h2 className="text-3xl font-sora font-bold mb-4 tracking-wide">
          Initializing <span className="text-cyan-400">CipherEye</span> Engine
        </h2>

        <div className="flex flex-col items-center gap-2 text-slate-400 font-mono text-sm mt-4">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {">"} Booting sensory pipeline...
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
          >
            {">"} Establishing secure connection...
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.5 }}
          >
            {">"} Generating AI evaluation matrix...
          </motion.p>
        </div>
      </motion.div>
    </div>
  );
}

export default function InterviewPage() {
  const { startAnalysis, stopAnalysis, metrics } = useVoiceAnalysis();
  // --- New Flow States ---
  const [flowState, setFlowState] = useState<FlowState>("landing");
  const [selectedRole, setSelectedRole] = useState("");
  const [targetInterviewId, setTargetInterviewId] = useState("");
  const [candidateProfile, setCandidateProfile] = useState<any>(null);

  // State management for the interview process
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [userResponse, setUserResponse] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [warningCount, setWarningCount] = useState(0);
  const [isInterviewTerminated, setIsInterviewTerminated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isStartingInterview, setIsStartingInterview] = useState(false);
  const [isPreparingInterview, setIsPreparingInterview] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [showGuidelines, setShowGuidelines] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);

  // Refs for audio and video handling
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const speechRecognitionRef = useRef<any>(null);
  const manualStopRef = useRef<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const previousWarningCountRef = useRef<number>(0);

  const playAlertSound = () => {
    try {
      const AudioContext =
        window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const audioCtx = new AudioContext();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.type = "sine";
      oscillator.frequency.value = 800; // 800 Hz beep

      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime); // Low volume

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.3); // Play for 0.3 seconds
    } catch (e) {
      console.error("Audio playback failed", e);
    }
  };

  useEffect(() => {
    if (warningCount > previousWarningCountRef.current) {
      playAlertSound();
    }
    previousWarningCountRef.current = warningCount;
  }, [warningCount]);

  // Check if backend is running on component mount
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch(`${API_URL}/health`, {
          method: "HEAD",
        }).catch(() => {});
      } catch (error) {}
    };
    checkBackend();
  }, []);

  const stopCameraAndWebSocket = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const startWebSocket = async () => {
    try {
      // Never keep an old stream/socket open (prevents duplicate warnings)
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }

      if (streamRef.current && videoRef.current) {
        videoRef.current.srcObject = streamRef.current;
      } else {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }

      const wsUrl = BACKEND_URL.replace("http", "ws") + "/ws/video";
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        intervalRef.current = setInterval(() => {
          if (
            videoRef.current &&
            canvasRef.current &&
            ws.readyState === WebSocket.OPEN
          ) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            if (video.videoWidth > 0 && video.videoHeight > 0) {
              // Downscale to max 640px width for faster backend processing
              const scale = Math.min(1, 640 / video.videoWidth);
              canvas.width = Math.round(video.videoWidth * scale);
              canvas.height = Math.round(video.videoHeight * scale);
              const ctx = canvas.getContext("2d");
              if (ctx) {
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
                ws.send(dataUrl);
              }
            }
          }
        }, 300); // 3 FPS
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (Array.isArray(data.alerts)) {
            setWarnings(data.alerts);
          }
          if (typeof data.warning_count === "number") {
            setWarningCount(data.warning_count);
          }
          if (data.terminated) {
            setIsInterviewTerminated(true);
            stopCameraAndWebSocket();
          }
        } catch (err) {}
      };
    } catch (err) {
      console.error("Camera access denied or failed", err);
      alert("Please allow camera access to start the interview.");
    }
  };

  useEffect(() => {
    if (interviewStarted && !isInterviewTerminated) {
      startWebSocket();
    } else {
      stopCameraAndWebSocket();
    }
    return () => stopCameraAndWebSocket();
  }, [interviewStarted, isInterviewTerminated]);

  // Function to start the interview
  const startInterview = async () => {
    try {
      // 1. Take permission explicitly before loading screen
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      streamRef.current = stream;

      // 2. Start loading screen
      setIsStartingInterview(true);
      setIsPreparingInterview(false);

      setWarnings([]);
      setWarningCount(0);
      setIsInterviewTerminated(false);
      previousWarningCountRef.current = 0;

      const formData = new FormData();
      formData.append("interview_id", targetInterviewId);

      const response = await fetch(`${BACKEND_URL}/interview/start`, {
        method: "POST",
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('cipher_token')}`
        },
        body: formData,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to start interview");
      }

      setSessionId(data.session_id);
      setCurrentQuestion(data.question);
      setInterviewStarted(true);
      setIsStartingInterview(false);
      playAudio(data.question);
      // WebSocket is started by the interviewStarted effect (single connection)
    } catch (error) {
      console.error("Error starting interview:", error);
      setIsStartingInterview(false);
      alert("Failed to start the interview session. Please check permissions.");
    }
  };

  // Function to submit text response
  const submitResponse = async () => {
    if (!userResponse.trim() || isInterviewTerminated) return;

    setIsLoading(true);
    let currentMetrics = metrics;
    if (isRecording) {
      currentMetrics = stopAnalysis(userResponse.length);
      setIsRecording(false);
    }

    try {
      const formData = new FormData();
      formData.append("question", currentQuestion);
      formData.append("answer_text", userResponse);
      formData.append("voice_metrics", JSON.stringify(currentMetrics || {}));
      if (sessionId) {
        formData.append("session_id", sessionId);
      }
      if (recordedAudioBlob) {
        formData.append("audio_response", recordedAudioBlob, "response.webm");
      }

      const response = await fetch(`${BACKEND_URL}/interview/submit`, {
        method: "POST",
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('cipher_token')}`
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to submit response");
      }

      const data = await response.json();

      if (data.status === "terminated") {
        setIsInterviewTerminated(true);
        stopCameraAndWebSocket();
        return;
      }

      if (data.status === "completed") {
        setFlowState("report");
        return;
      }

      setCurrentQuestion(data.next_question);
      setUserResponse("");
      setRecordedAudioBlob(null);

      // Handle any cheating alerts (still need logic for this from websocket or backend)
      // Play audio for next question
      playAudio(data.next_question);
    } catch (error) {
      console.error("Error submitting response:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Function to start real-time audio recording
  const startRecording = async () => {
    try {
      setRecordedAudioBlob(null);

      let stream = streamRef.current;
      if (!stream) {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        streamRef.current = stream;
      }

      // Start MediaRecorder to save audio
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/webm",
        });
        setRecordedAudioBlob(audioBlob);
      };
      mediaRecorder.start();

      // Start Voice Analysis
      startAnalysis(stream);

      // Start SpeechRecognition for real-time text
      const SpeechRecognition =
        window.SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        setUserResponse(""); // Clear previous response
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;

        let finalTranscripts = "";

        recognition.onresult = (event: any) => {
          let interimTranscript = "";
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscripts += event.results[i][0].transcript + " ";
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }
          setUserResponse(finalTranscripts + interimTranscript);
        };

        // Do not auto-stop on silence
        recognition.onend = () => {
          if (!manualStopRef.current) {
            try {
              recognition.start();
            } catch (e) {}
          } else {
            setIsRecording(false);
          }
        };

        speechRecognitionRef.current = recognition;
        manualStopRef.current = false;
        recognition.start();
        setIsRecording(true);
      } else {
        alert(
          "Speech recognition is not supported in this browser. Please type your answer.",
        );
      }
    } catch (error) {
      console.error("Error starting recording:", error);
    }
  };

  // Function to stop audio recording
  const stopRecording = () => {
    manualStopRef.current = true;
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === "recording"
    ) {
      mediaRecorderRef.current.stop();
    }
    if (speechRecognitionRef.current) {
      speechRecognitionRef.current.stop();
    }
    stopAnalysis(userResponse.length);
    setIsRecording(false);
  };

  // Function to play audio from the backend
  const playAudio = async (textToPlay?: string | React.MouseEvent) => {
    try {
      if (audioRef.current) {
        const text = typeof textToPlay === 'string' ? textToPlay : currentQuestion;
        // Add timestamp to prevent caching
        audioRef.current.src = `${BACKEND_URL}/audio?t=${Date.now()}&text=${encodeURIComponent(text || '')}`;

        // Play the audio and update state
        const playPromise = audioRef.current.play();

        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setAudioPlaying(true);
            })
            .catch((error) => {
              console.error("Error playing audio:", error);
              setAudioPlaying(false);
            });
        }
      }
    } catch (error) {
      console.error("Error playing audio:", error);
      setAudioPlaying(false);
    }
  };

  // Function to handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Submit with Ctrl+Enter or Cmd+Enter
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key === "Enter" &&
        userResponse.trim() &&
        !isLoading &&
        !isRecording
      ) {
        submitResponse();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [userResponse, isLoading, isRecording]);

  // Clean up resources when component unmounts
  useEffect(() => {
    // Only access APIs and localStorage in client
    setProfileImage(localStorage.getItem("cipher_profile_image"));
    setUserName(localStorage.getItem("cipher_user"));

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <div
      className={`min-h-screen ${interviewStarted ? "bg-gradient-to-br from-indigo-900 via-purple-800 to-pink-700 p-4 md:p-8 flex flex-col items-center justify-center" : ""}`}
    >
      {/* Audio element for playing AI responses */}
      <audio
        ref={audioRef}
        onEnded={() => setAudioPlaying(false)}
        onError={(e) => {
          console.error("Audio error:", e);
          setAudioPlaying(false);
        }}
      />

      <div className={`w-full ${interviewStarted ? "max-w-6xl relative" : ""}`}>
        {/* Profile Image top right when logged in */}
        {interviewStarted && profileImage && (
          <div className="absolute top-0 right-0 flex items-center gap-3 bg-black/40 backdrop-blur-md rounded-full p-1.5 pr-4 border border-white/10 z-50">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]">
              <img
                src={profileImage}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            {userName && (
              <span className="text-sm font-medium text-slate-200">
                {userName}
              </span>
            )}
          </div>
        )}

        {/* The Landing Page handles its own headers, so we conditionally hide the default one */}
        {interviewStarted && (
          <div className="text-center mb-8">
            <motion.h1
              className="text-4xl md:text-6xl font-bold text-white mb-4"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 10,
              }}
            >
              AI Interview Assistant
            </motion.h1>
            <motion.p
              className="text-xl text-white/80"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              Your intelligent interview companion with cheating surveillance
            </motion.p>
          </div>
        )}

        {/* Start Screen */}
        {flowState === "landing" ? (
          <LandingPage
            onStartInterview={() => setFlowState("role_selection")}
          />
        ) : flowState === "role_selection" ? (
          <RoleSelector
            onSelect={(role) => {
              setSelectedRole(role);
              setFlowState("resume_upload");
            }}
          />
        ) : flowState === "resume_upload" ? (
          <ResumeUpload
            role={selectedRole}
            onUploadSuccess={(id, profile) => {
              setTargetInterviewId(id);
              setCandidateProfile(profile);
              setFlowState("interview");
              setIsPreparingInterview(true);
            }}
          />
        ) : flowState === "report" ? (
          <FinalReport sessionId={sessionId!} />
        ) : isPreparingInterview ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] bg-[#0B1120]/80 backdrop-blur-xl rounded-2xl border border-white/10 p-8 text-center max-w-2xl mx-auto shadow-2xl relative overflow-hidden">
            <div className="absolute top-[-20%] left-[-10%] w-[300px] h-[300px] bg-blue-500/10 rounded-full blur-[80px]" />
            <AlertTriangle className="w-16 h-16 text-blue-500 mb-6" />
            <h2 className="text-3xl font-sora font-bold text-white mb-4">
              Interview Setup
            </h2>
            <p className="text-slate-300 mb-8 text-lg">
              You are about to start the AI Interview. Please ensure you are in
              a quiet, well-lit room. CipherEye requires{" "}
              <strong className="text-white">Camera and Microphone</strong>{" "}
              access to proceed.
            </p>
            <Button
              onClick={startInterview}
              className="bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-full px-8 py-6 text-lg shadow-[0_0_20px_rgba(59,130,246,0.5)] transition-all transform hover:scale-105"
            >
              Grant Permissions & Start
            </Button>
            <Button
              variant="ghost"
              onClick={() => setIsPreparingInterview(false)}
              className="mt-4 text-slate-400 hover:text-white"
            >
              Cancel
            </Button>
          </div>
        ) : isStartingInterview ? (
          <StartingScreen />
        ) : (
          // Main Interview Interface
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Panel - Video Feed */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-1"
            >
              <Card className="bg-black/30 backdrop-blur-md border-none text-white h-full">
                <CardHeader className="pb-2">
                  <CardTitle className="flex justify-between items-center">
                    <span>Video Monitoring</span>
                    <Badge
                      variant={warningCount > 0 ? "destructive" : "outline"}
                      className={`${warningCount > 0 ? "bg-red-500" : "bg-white/20"} text-white`}
                    >
                      Warnings: {warningCount}/3
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="relative rounded-lg overflow-hidden bg-black/20 aspect-video">
                    {interviewStarted && !isInterviewTerminated && (
                      <>
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          className="w-full h-full object-cover rounded-lg"
                        />
                        <canvas ref={canvasRef} className="hidden" />
                      </>
                    )}

                    {isInterviewTerminated && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                        <div className="text-center p-4">
                          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-2" />
                          <h3 className="text-xl font-bold text-white">
                            Interview Terminated
                          </h3>
                          <p className="text-white/80">
                            Too many violations detected
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <AnimatePresence>
                    {warnings.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-2"
                      >
                        {warnings.map((warning, index) => (
                          <Alert
                            key={index}
                            variant="destructive"
                            className="bg-red-500/80 border-none text-white"
                          >
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>Warning Detected!</AlertTitle>
                            <AlertDescription>{warning}</AlertDescription>
                          </Alert>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CardContent>
              </Card>
            </motion.div>

            {/* Right Panel - Interview Q&A */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-2"
            >
              <Card className="bg-white/10 backdrop-blur-md border-none text-white h-full">
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>AI Interview</span>
                    {audioPlaying && (
                      <Badge className="bg-blue-500/80 text-white animate-pulse">
                        Speaking...
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Question Display */}
                  <div className="bg-white/10 p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-white/70 mb-2">
                      Current Question:
                    </h3>
                    <p className="text-lg">{currentQuestion}</p>

                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-4 bg-white/20 hover:bg-white/30 border-none text-white"
                      onClick={playAudio}
                      disabled={audioPlaying}
                    >
                      <Play className="mr-2 h-4 w-4" />
                      {audioPlaying ? "Playing..." : "Play Question"}
                    </Button>
                  </div>

                  {/* Response Input */}
                  {!isInterviewTerminated && (
                    <div className="space-y-4">
                      <Textarea
                        placeholder="Type your response here..."
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/50 min-h-[120px]"
                        value={userResponse}
                        onChange={(e) => setUserResponse(e.target.value)}
                        disabled={isLoading || isRecording}
                      />

                      <div className="flex gap-2 justify-end">
                        {!isRecording ? (
                          <Button
                            variant="outline"
                            className="bg-white/20 hover:bg-white/30 border-none text-white"
                            onClick={startRecording}
                            disabled={isLoading}
                          >
                            <Mic className="mr-2 h-4 w-4" />
                            Record Answer
                          </Button>
                        ) : (
                          <Button
                            variant="destructive"
                            onClick={stopRecording}
                            className="bg-red-500 hover:bg-red-600"
                          >
                            <div className="mr-2 h-2 w-2 rounded-full bg-white animate-pulse" />
                            Stop Recording
                          </Button>
                        )}

                        <Button
                          onClick={submitResponse}
                          disabled={
                            isLoading || isRecording || !userResponse.trim()
                          }
                          className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white border-none"
                        >
                          {isLoading ? (
                            <div className="flex items-center">
                              <div className="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                              Submitting...
                            </div>
                          ) : (
                            <>
                              <Send className="mr-2 h-4 w-4" />
                              Submit Answer
                            </>
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => {
                            stopCameraAndWebSocket();
                            setInterviewStarted(false);
                            window.location.href = "/";
                          }}
                          className="bg-red-500/20 hover:bg-red-500/30 border-none text-red-500 ml-2"
                        >
                          End Interview
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Terminated Interview Message */}
                  {isInterviewTerminated && (
                    <div className="bg-red-500/20 border border-red-500/30 p-6 rounded-lg text-center">
                      <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                      <h3 className="text-xl font-bold text-white mb-2">
                        Interview Terminated
                      </h3>
                      <p className="text-white/80 mb-4">
                        Your interview has been terminated due to multiple
                        violations of our guidelines.
                      </p>
                      <Button
                        onClick={startInterview}
                        className="bg-white/20 hover:bg-white/30 text-white"
                      >
                        Restart Interview
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
