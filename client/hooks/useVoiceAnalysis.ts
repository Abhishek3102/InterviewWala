import { useState, useEffect, useRef, useCallback } from 'react';

export interface VoiceMetrics {
  confidenceScore: number;
  hesitationLevel: 'Low' | 'Medium' | 'High';
  speechSpeed: 'Slow' | 'Normal' | 'Fast';
  pauseCount: number;
}

export function useVoiceAnalysis() {
  const [metrics, setMetrics] = useState<VoiceMetrics | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  
  const isRecordingRef = useRef(false);
  const startTimeRef = useRef<number>(0);
  const pauseCountRef = useRef<number>(0);
  const lastVolumeRef = useRef<number>(0);
  const silenceStartRef = useRef<number | null>(null);

  const startAnalysis = useCallback(async (stream: MediaStream) => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioContextRef.current = ctx;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyser);
      sourceRef.current = source;

      isRecordingRef.current = true;
      startTimeRef.current = Date.now();
      pauseCountRef.current = 0;
      silenceStartRef.current = null;

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const analyze = () => {
        if (!isRecordingRef.current) return;
        
        analyser.getByteFrequencyData(dataArray);
        const sum = dataArray.reduce((a, b) => a + b, 0);
        const averageVolume = sum / bufferLength;
        
        // Simple silence detection (threshold can be adjusted)
        if (averageVolume < 10) {
            if (!silenceStartRef.current) {
                silenceStartRef.current = Date.now();
            } else if (Date.now() - silenceStartRef.current > 1000) {
                // If silence is longer than 1 second, it's a pause
                if (lastVolumeRef.current >= 10) {
                    pauseCountRef.current += 1;
                }
                lastVolumeRef.current = averageVolume;
            }
        } else {
            silenceStartRef.current = null;
            lastVolumeRef.current = averageVolume;
        }

        requestAnimationFrame(analyze);
      };
      
      analyze();
      
    } catch (err) {
      console.error("Error starting voice analysis:", err);
    }
  }, []);

  const stopAnalysis = useCallback((transcriptLength: number = 0) => {
    isRecordingRef.current = false;
    
    if (audioContextRef.current) {
        audioContextRef.current.close();
    }
    
    const durationSeconds = (Date.now() - startTimeRef.current) / 1000;
    const durationMinutes = durationSeconds / 60;
    
    // Estimate WPM based on transcript character length (avg 5 chars per word)
    const estimatedWords = transcriptLength / 5;
    const wpm = durationMinutes > 0 ? estimatedWords / durationMinutes : 0;
    
    let speed: 'Slow' | 'Normal' | 'Fast' = 'Normal';
    if (wpm < 100) speed = 'Slow';
    else if (wpm > 160) speed = 'Fast';
    
    let hesitation: 'Low' | 'Medium' | 'High' = 'Low';
    if (pauseCountRef.current > 5) hesitation = 'High';
    else if (pauseCountRef.current > 2) hesitation = 'Medium';
    
    let confidence = 100;
    if (speed === 'Slow') confidence -= 10;
    if (speed === 'Fast') confidence -= 5;
    if (hesitation === 'High') confidence -= 20;
    if (hesitation === 'Medium') confidence -= 10;
    
    confidence = Math.max(0, Math.min(100, confidence));
    
    const result: VoiceMetrics = {
        confidenceScore: confidence,
        hesitationLevel: hesitation,
        speechSpeed: speed,
        pauseCount: pauseCountRef.current
    };
    
    setMetrics(result);
    return result;
  }, []);

  return { startAnalysis, stopAnalysis, metrics };
}
