import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Upload, FileText, Loader2 } from "lucide-react";

interface ResumeUploadProps {
  role: string;
  onUploadSuccess: (interviewId: string, profile: any) => void;
}

export function ResumeUpload({ role, onUploadSuccess }: ResumeUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("role", role);

    try {
      const response = await fetch(
        "http://localhost:8000/interview/upload_resume",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("cipher_token")}`,
          },
          body: formData,
        },
      );

      if (response.ok) {
        const data = await response.json();
        onUploadSuccess(data.interview_id, data.profile);
      } else {
        alert("Failed to upload resume. Please try again.");
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert("An error occurred during upload.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-8 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[#0a101d] border border-white/10 rounded-3xl p-12 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-emerald-500/5 blur-3xl rounded-full" />

        <div className="relative z-10">
          <div className="w-20 h-20 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <FileText size={32} />
          </div>

          <h2 className="text-2xl font-bold text-white mb-2">Upload Resume</h2>
          <p className="text-gray-400 mb-8">
            Targeting:{" "}
            <span className="text-emerald-400 font-medium">{role}</span>
            <br />
            Our AI will parse your resume to personalize the interview.
          </p>

          <input
            type="file"
            accept=".pdf,.docx,.doc"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center justify-center gap-3 w-full py-4 rounded-xl bg-white text-black font-semibold hover:bg-gray-100 transition-colors disabled:opacity-50"
          >
            {isUploading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Parsing AI Profile...
              </>
            ) : (
              <>
                <Upload size={20} />
                Select PDF or DOCX
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
