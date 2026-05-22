"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Eye, Mail, Lock, User, ArrowRight, Loader2, Camera, Upload, X } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function RegisterPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  
  // Profile Photo State
  const [photoMode, setPhotoMode] = useState<"none" | "upload" | "camera">("none")
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoBlob, setPhotoBlob] = useState<Blob | null>(null)
  
  // Camera Refs
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [isCameraActive, setIsCameraActive] = useState(false)

  const router = useRouter()

  useEffect(() => {
    if (localStorage.getItem("cipher_token")) {
      router.push("/")
    }
  }, [router])

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  const attachStream = useCallback((node: HTMLVideoElement) => {
    videoRef.current = node
    if (node && streamRef.current) {
      if (node.srcObject !== streamRef.current) {
        node.srcObject = streamRef.current
      }
    }
  }, [])

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } })
      streamRef.current = stream
      setPhotoMode("camera")
      setIsCameraActive(true)
    } catch (err) {
      console.error("Camera access denied:", err)
      setError("Camera access denied or unavailable.")
    }
  }

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach(track => track.stop())
      videoRef.current.srcObject = null
    }
    setIsCameraActive(false)
  }

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext("2d")
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth
        canvasRef.current.height = videoRef.current.videoHeight
        context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height)
        
        const dataUrl = canvasRef.current.toDataURL("image/jpeg")
        setPhotoPreview(dataUrl)
        
        canvasRef.current.toBlob((blob) => {
          if (blob) setPhotoBlob(blob)
        }, "image/jpeg", 0.9)
        
        stopCamera()
      }
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setPhotoMode("upload")
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
      setPhotoBlob(file)
    }
  }

  const clearPhoto = () => {
    setPhotoPreview(null)
    setPhotoBlob(null)
    setPhotoMode("none")
    stopCamera()
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const formData = new FormData()
      formData.append("name", name)
      formData.append("email", email)
      formData.append("password", password)
      if (photoBlob) {
        formData.append("profile_image", photoBlob, "profile.jpg")
      }

      const response = await fetch("/api/auth/register", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.detail || "Registration failed")
      }

      router.push("/login")
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#050816] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px]" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-[#0B1120]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl z-10 my-8"
      >
        <div className="flex flex-col items-center mb-8">
          <Link href="/" className="flex items-center gap-2 mb-6">
            <Eye className="w-10 h-10 text-blue-500" />
            <span className="text-2xl font-bold font-sora tracking-wide text-white">
              Cipher<span className="text-cyan-400">Eye</span>
            </span>
          </Link>
          <h1 className="text-2xl font-sora font-semibold text-white">Create Account</h1>
          <p className="text-slate-400 text-sm mt-2">Join the next generation of technical hiring</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm mb-6 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          
          {/* Profile Photo Section */}
          <div className="flex flex-col items-center justify-center py-4 border border-dashed border-white/20 rounded-xl bg-black/20 mb-4">
            <AnimatePresence mode="wait">
              {!photoPreview && !isCameraActive ? (
                <motion.div 
                  key="options"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-4 w-full px-4"
                >
                  <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700">
                    <User className="w-8 h-8 text-slate-500" />
                  </div>
                  <div className="flex gap-2 w-full">
                    <button type="button" onClick={startCamera} className="flex-1 flex items-center justify-center gap-2 py-2 bg-blue-600/20 text-blue-400 rounded-lg hover:bg-blue-600/30 transition-colors text-sm font-medium border border-blue-500/30">
                      <Camera className="w-4 h-4" /> Live Photo
                    </button>
                    <label className="flex-1 flex items-center justify-center gap-2 py-2 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition-colors cursor-pointer text-sm font-medium border border-slate-600">
                      <Upload className="w-4 h-4" /> Upload
                      <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                    </label>
                  </div>
                </motion.div>
              ) : isCameraActive ? (
                <motion.div 
                  key="camera"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-6 w-full px-4 py-2"
                >
                  <div className="relative w-48 h-48 rounded-full overflow-hidden border-4 border-blue-500 shadow-[0_0_30px_rgba(59,130,246,0.3)]">
                    <video ref={attachStream} className="w-full h-full object-cover" autoPlay muted playsInline />
                  </div>
                  
                  {/* Camera Controls */}
                  <div className="flex items-center justify-center w-full relative h-20">
                    <button 
                      type="button" 
                      onClick={stopCamera} 
                      className="absolute left-4 text-slate-400 hover:text-red-400 transition-colors text-sm font-medium flex items-center gap-1"
                    >
                      Cancel
                    </button>
                    
                    {/* Circular Shutter Button */}
                    <button 
                      type="button" 
                      onClick={capturePhoto} 
                      className="w-16 h-16 rounded-full border-[3px] border-white/50 p-1 flex items-center justify-center hover:border-blue-400 hover:scale-105 transition-all group"
                      title="Take Photo"
                    >
                      <div className="w-full h-full bg-white rounded-full group-hover:bg-blue-500 transition-colors shadow-inner"></div>
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="preview"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-4 w-full px-4"
                >
                  <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                    <img src={photoPreview!} alt="Profile Preview" className="w-full h-full object-cover" />
                  </div>
                  <button type="button" onClick={clearPhoto} className="flex items-center gap-2 py-1.5 px-4 bg-slate-800 text-slate-300 rounded-full hover:bg-slate-700 transition-colors text-xs font-medium border border-slate-600">
                    <X className="w-3 h-3" /> Remove Photo
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
            <canvas ref={canvasRef} className="hidden" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input 
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-[#050816] border border-white/10 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                placeholder="John Doe"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-[#050816] border border-white/10 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                placeholder="name@company.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-[#050816] border border-white/10 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={isLoading || isCameraActive}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg py-3 flex items-center justify-center transition-colors disabled:opacity-50 mt-6"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
              <>
                Create Account <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-slate-400 text-sm mt-8">
          Already have an account?{" "}
          <Link href="/login" className="text-blue-400 hover:text-blue-300 font-medium">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
