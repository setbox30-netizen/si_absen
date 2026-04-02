
import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { Camera, RefreshCw } from 'lucide-react';

export interface CameraViewHandle {
  capture: () => void;
}

interface CameraViewProps {
  onCapture: (base64: string) => void;
  isLoading?: boolean;
  hideButton?: boolean;
}

const CameraView = forwardRef<CameraViewHandle, CameraViewProps>(({ onCapture, isLoading, hideButton = false }, ref) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [streamActive, setStreamActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useImperativeHandle(ref, () => ({
    capture: () => {
      handleCapture();
    }
  }));

  const startCamera = async () => {
    setError(null);
    try {
      // Try with facingMode: 'user' first
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } 
        });
      } catch (e) {
        console.warn("Front camera not found, trying any available camera...");
        // Fallback to any available camera
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: { ideal: 640 }, height: { ideal: 480 } } 
        });
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setStreamActive(true);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError') {
          setError("Izin kamera ditolak. Silakan aktifkan izin kamera di browser.");
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          setError("Kamera tidak ditemukan pada perangkat ini.");
        } else {
          setError("Gagal mengakses kamera: " + err.message);
        }
      } else {
        setError("Gagal mengakses kamera.");
      }
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const base64 = canvasRef.current.toDataURL('image/jpeg').split(',')[1];
        onCapture(base64);
      }
    }
  };

  return (
    <div className="relative w-full max-w-md mx-auto aspect-square rounded-[3rem] overflow-hidden shadow-2xl border-4 border-white">
      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        className={`w-full h-full object-cover scale-x-[-1] transition-opacity duration-500 ${streamActive ? 'opacity-100' : 'opacity-0'}`}
      />

      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-slate-900 text-center">
          <div className="w-16 h-16 bg-rose-500/20 rounded-full flex items-center justify-center mb-4">
            <Camera className="w-8 h-8 text-rose-500" />
          </div>
          <p className="text-white font-bold mb-2">Akses Kamera Gagal</p>
          <p className="text-slate-400 text-sm mb-6">{error}</p>
          <button 
            onClick={() => startCamera()}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-full font-bold text-sm hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Coba Lagi
          </button>
        </div>
      )}
      
      {/* Overlay UI */}
      <div className="absolute inset-0 flex flex-col items-center justify-between p-6 pointer-events-none">
        <div className="w-full flex justify-between items-start">
          <div className="bg-black/50 backdrop-blur-md text-white text-[10px] px-3 py-1.5 rounded-full flex items-center gap-2 uppercase tracking-widest font-black">
            <div className={`w-2 h-2 rounded-full ${streamActive ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            Live
          </div>
        </div>

        {/* Scan Frame */}
        <div className="w-48 h-48 border-2 border-dashed border-white/40 rounded-full relative">
          <div className="absolute inset-0 bg-white/5" />
        </div>

        {!hideButton && (
          <button
            onClick={(e) => { e.preventDefault(); handleCapture(); }}
            disabled={isLoading}
            className="pointer-events-auto bg-white hover:bg-blue-50 active:scale-95 transition-all w-14 h-14 rounded-full flex items-center justify-center shadow-xl ring-4 ring-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed mb-2"
          >
            {isLoading ? (
              <RefreshCw className="w-6 h-6 text-blue-600 animate-spin" />
            ) : (
              <Camera className="w-6 h-6 text-blue-600" />
            )}
          </button>
        )}
      </div>
      
      {/* Scanning animation effect */}
      <div className="absolute top-0 left-0 w-full h-1 bg-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.5)] animate-scan z-20" />
      
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
});

CameraView.displayName = 'CameraView';

export default CameraView;
