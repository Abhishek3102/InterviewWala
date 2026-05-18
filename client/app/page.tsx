"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Mic, Send, AlertTriangle, Play, Info } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { LandingPage } from "@/components/landing/LandingPage"

// Backend URLs
const BACKEND_URL = "http://localhost:5000"
const API_URL = "/api"

// Cool Loading Screen Component
function StartingScreen() {
  const [countdown, setCountdown] = useState(3)
  
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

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
            <span className="text-4xl font-bold font-sora text-cyan-400">{countdown}</span>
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
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>{'>'} Booting sensory pipeline...</motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}>{'>'} Establishing secure connection...</motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.5 }}>{'>'} Generating AI evaluation matrix...</motion.p>
        </div>
      </motion.div>
    </div>
  )
}

export default function InterviewPage() {
  // State management for the interview process
  const [interviewStarted, setInterviewStarted] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState("")
  const [userResponse, setUserResponse] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const [warnings, setWarnings] = useState<string[]>([])
  const [warningCount, setWarningCount] = useState(0)
  const [isInterviewTerminated, setIsInterviewTerminated] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isStartingInterview, setIsStartingInterview] = useState(false)
  const [audioPlaying, setAudioPlaying] = useState(false)
  const [showGuidelines, setShowGuidelines] = useState(false)
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const [userName, setUserName] = useState<string | null>(null)

  // Refs for audio handling
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  // Check if backend is running on component mount
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch(`${API_URL}/video_feed`, {
          method: "HEAD",
        })
        console.log("Backend status:", response.status)
      } catch (error) {
        console.error("Backend not available:", error)
      }
    }
    checkBackend()
  }, [])

  // Function to start the interview
  const startInterview = async () => {
    setIsStartingInterview(true)
    try {
      const token = localStorage.getItem("cipher_token")
      const response = await fetch(`${API_URL}/start_interview`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
      })

      if (!response.ok) {
        throw new Error("Failed to start interview")
      }

      const data = await response.json()
      setCurrentQuestion(data.question)
      setInterviewStarted(true)
      setWarnings([])
      setWarningCount(0)
      setIsInterviewTerminated(false)
      playAudio()
    } catch (error) {
      console.error("Error starting interview:", error)
    } finally {
      setIsStartingInterview(false)
    }
  }

  // Function to submit text response
  const submitResponse = async () => {
    if (!userResponse.trim()) return

    setIsLoading(true)
    try {
      const formData = new FormData()
      formData.append("text_response", userResponse)

      const token = localStorage.getItem("cipher_token")
      const response = await fetch(`${API_URL}/submit_response`, {
        method: "POST",
        headers: {
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Failed to submit response")
      }

      const data = await response.json()

      // Check if interview was terminated
      if (data.message && data.message.includes("terminated")) {
        setIsInterviewTerminated(true)
        return
      }

      setCurrentQuestion(data.question)
      setUserResponse("")

      // Handle any cheating alerts
      if (data.alerts && data.alerts.length > 0) {
        setWarnings(data.alerts)
        setWarningCount((prev) => {
          const newCount = prev + 1
          if (newCount >= 3) {
            setIsInterviewTerminated(true)
          }
          return newCount
        })
      }

      playAudio()
    } catch (error) {
      console.error("Error submitting response:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // Function to start audio recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" }) // Browser records in WebM
        const formData = new FormData()
        formData.append("audio_response", audioBlob, "recording.webm")

        setIsLoading(true)
        try {
          const token = localStorage.getItem("cipher_token")
          const response = await fetch(`${API_URL}/submit_response`, {
            method: "POST",
            headers: {
              ...(token ? { "Authorization": `Bearer ${token}` } : {})
            },
            body: formData,
          })

          if (!response.ok) {
            throw new Error("Failed to submit audio response")
          }

          const data = await response.json()

          // Check if interview was terminated
          if (data.message && data.message.includes("terminated")) {
            setIsInterviewTerminated(true)
            return
          }

          setCurrentQuestion(data.question)
          setUserResponse("")

          // Handle any cheating alerts
          if (data.alerts && data.alerts.length > 0) {
            setWarnings(data.alerts)
            setWarningCount((prev) => {
              const newCount = prev + 1
              if (newCount >= 3) {
                setIsInterviewTerminated(true)
              }
              return newCount
            })
          }

          // Set the transcribed text if available
          if (data.user_text) {
            setUserResponse(data.user_text)
          }

          playAudio()
        } catch (error) {
          console.error("Error submitting audio response:", error)
        } finally {
          setIsLoading(false)
        }
      }

      mediaRecorder.start()
      setIsRecording(true)
    } catch (error) {
      console.error("Error starting recording:", error)
    }
  }

  // Function to stop audio recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)

      // Stop all tracks in the stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }
    }
  }

  // Function to play audio from the backend
  const playAudio = async () => {
    try {
      if (audioRef.current) {
        // Add timestamp to prevent caching
        audioRef.current.src = `${BACKEND_URL}/audio?t=${Date.now()}`

        // Play the audio and update state
        const playPromise = audioRef.current.play()

        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setAudioPlaying(true)
            })
            .catch((error) => {
              console.error("Error playing audio:", error)
              setAudioPlaying(false)
            })
        }
      }
    } catch (error) {
      console.error("Error playing audio:", error)
      setAudioPlaying(false)
    }
  }

  // Function to handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Submit with Ctrl+Enter or Cmd+Enter
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && userResponse.trim() && !isLoading && !isRecording) {
        submitResponse()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [userResponse, isLoading, isRecording])

  // Clean up resources when component unmounts
  useEffect(() => {
    // Only access APIs and localStorage in client
    setProfileImage(localStorage.getItem("cipher_profile_image"))
    setUserName(localStorage.getItem("cipher_user"))

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  return (
    <div className={`min-h-screen ${interviewStarted ? 'bg-gradient-to-br from-indigo-900 via-purple-800 to-pink-700 p-4 md:p-8 flex flex-col items-center justify-center' : ''}`}>
      {/* Audio element for playing AI responses */}
      <audio
        ref={audioRef}
        onEnded={() => setAudioPlaying(false)}
        onError={(e) => {
          console.error("Audio error:", e)
          setAudioPlaying(false)
        }}
      />

      <div className={`w-full ${interviewStarted ? 'max-w-6xl relative' : ''}`}>
        
        {/* Profile Image top right when logged in */}
        {interviewStarted && profileImage && (
          <div className="absolute top-0 right-0 flex items-center gap-3 bg-black/40 backdrop-blur-md rounded-full p-1.5 pr-4 border border-white/10 z-50">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]">
              <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
            </div>
            {userName && <span className="text-sm font-medium text-slate-200">{userName}</span>}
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
        {!interviewStarted && !isStartingInterview ? (
          <LandingPage onStartInterview={startInterview} />
        ) : isStartingInterview && !interviewStarted ? (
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
                      <img
                        src={`${BACKEND_URL}/video_feed?t=${Date.now()}`}
                        alt="Video Feed"
                        className="w-full h-full object-cover"
                      />
                    )}

                    {isInterviewTerminated && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                        <div className="text-center p-4">
                          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-2" />
                          <h3 className="text-xl font-bold text-white">Interview Terminated</h3>
                          <p className="text-white/80">Too many violations detected</p>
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
                          <Alert key={index} variant="destructive" className="bg-red-500/80 border-none text-white">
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
                    {audioPlaying && <Badge className="bg-blue-500/80 text-white animate-pulse">Speaking...</Badge>}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Question Display */}
                  <div className="bg-white/10 p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-white/70 mb-2">Current Question:</h3>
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
                          <Button variant="destructive" onClick={stopRecording} className="bg-red-500 hover:bg-red-600">
                            <div className="mr-2 h-2 w-2 rounded-full bg-white animate-pulse" />
                            Stop Recording
                          </Button>
                        )}

                        <Button
                          onClick={submitResponse}
                          disabled={isLoading || isRecording || !userResponse.trim()}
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
                      </div>
                    </div>
                  )}

                  {/* Terminated Interview Message */}
                  {isInterviewTerminated && (
                    <div className="bg-red-500/20 border border-red-500/30 p-6 rounded-lg text-center">
                      <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                      <h3 className="text-xl font-bold text-white mb-2">Interview Terminated</h3>
                      <p className="text-white/80 mb-4">
                        Your interview has been terminated due to multiple violations of our guidelines.
                      </p>
                      <Button onClick={startInterview} className="bg-white/20 hover:bg-white/30 text-white">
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
  )
}
