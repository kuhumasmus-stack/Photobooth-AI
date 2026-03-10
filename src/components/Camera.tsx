import React, { useRef, useState, useCallback } from 'react';
import { Camera as CameraIcon, RefreshCw, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CameraProps {
  onCapture: (photoUrl: string) => void;
  onClose: () => void;
  targetAspectRatio?: number;
}

export const Camera: React.FC<CameraProps> = ({ onCapture, onClose, targetAspectRatio = 1.4 }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isCapturingRef = useRef(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [mode, setMode] = useState<'normal' | 'bw'>('bw');

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setError(null);
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Could not access camera. Please check permissions.");
    }
  };

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  const capture = () => {
    if (isCapturingRef.current) return;
    
    if (videoRef.current && canvasRef.current) {
      isCapturingRef.current = true;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Calculate crop dimensions to match target aspect ratio
      const videoWidth = video.videoWidth;
      const videoHeight = video.videoHeight;
      const videoAspectRatio = videoWidth / videoHeight;
      
      let sourceWidth = videoWidth;
      let sourceHeight = videoHeight;
      let sourceX = 0;
      let sourceY = 0;
      
      if (videoAspectRatio > targetAspectRatio) {
        // Video is wider than target, crop sides
        sourceWidth = videoHeight * targetAspectRatio;
        sourceX = (videoWidth - sourceWidth) / 2;
      } else {
        // Video is taller than target, crop top/bottom
        sourceHeight = videoWidth / targetAspectRatio;
        sourceY = (videoHeight - sourceHeight) / 2;
      }

      canvas.width = 1000; // Fixed high resolution for capture
      canvas.height = 1000 / targetAspectRatio;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Apply filter to the captured image
        if (mode === 'bw') {
          ctx.filter = 'grayscale(100%) contrast(125%)';
        } else {
          ctx.filter = 'none';
        }
        
        // Mirror the image for the user
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        
        ctx.drawImage(
          video, 
          sourceX, sourceY, sourceWidth, sourceHeight, 
          0, 0, canvas.width, canvas.height
        );
        const dataUrl = canvas.toDataURL('image/png');
        onCapture(dataUrl);
      }
      // Reset ref after a short delay to be safe, though component usually unmounts
      setTimeout(() => { isCapturingRef.current = false; }, 500);
    }
  };

  const startCountdown = () => {
    if (countdown !== null) return;
    setCountdown(3);
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev === 1) {
          clearInterval(timer);
          capture();
          return null;
        }
        return prev ? prev - 1 : null;
      });
    }, 1000);
  };

  React.useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-2xl bg-white border-2 border-black overflow-hidden rounded-sm"
      >
        <div className="flex items-center justify-between p-6 border-b-2 border-black bg-black">
          <h2 className="font-display text-2xl text-white italic">Capture Moment</h2>
          <button onClick={() => { stopCamera(); onClose(); }} className="p-2 hover:bg-white/20 rounded-full text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="relative bg-black flex items-center justify-center overflow-hidden" style={{ aspectRatio: targetAspectRatio }}>
          {error ? (
            <div className="text-white text-center p-8">
              <p className="font-serif italic text-lg mb-6">{error}</p>
              <button onClick={startCamera} className="sketch-btn-primary">Retry Camera</button>
            </div>
          ) : (
            <>
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className={`w-full h-full object-cover scale-x-[-1] transition-all duration-300 ${mode === 'bw' ? 'grayscale contrast-125' : ''}`}
              />
              <AnimatePresence>
                {countdown !== null && (
                  <motion.div 
                    initial={{ scale: 2, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  >
                    <span className="text-white font-display text-9xl italic">
                      {countdown}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>

        <div className="p-8 flex flex-col items-center gap-8 bg-white">
          <div className="flex gap-4 p-1 bg-sketch-gray/20 rounded-sm border-2 border-black">
            <button 
              onClick={() => setMode('normal')}
              className={`px-6 py-2 font-mono text-sm transition-all ${mode === 'normal' ? 'bg-black text-white' : 'hover:bg-black/5'}`}
            >
              NORMAL
            </button>
            <button 
              onClick={() => setMode('bw')}
              className={`px-6 py-2 font-mono text-sm transition-all ${mode === 'bw' ? 'bg-black text-white' : 'hover:bg-black/5'}`}
            >
              BLACK & WHITE
            </button>
          </div>

          <div className="flex justify-center gap-6 w-full">
            <button 
              onClick={startCountdown} 
              disabled={countdown !== null || !!error}
              className="sketch-btn-primary flex items-center gap-3 text-xl px-12 py-5 disabled:opacity-50"
            >
              <CameraIcon size={28} />
              Capture
            </button>
            <button 
              onClick={startCamera}
              className="sketch-btn flex items-center gap-2 px-6"
            >
              <RefreshCw size={20} />
              Reset
            </button>
          </div>
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </motion.div>
    </div>
  );
};
