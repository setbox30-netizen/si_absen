
import React, { useState, useEffect, useRef } from 'react';
import { LogIn, LogOut, Clock, MapPin, ShieldCheck, AlertCircle } from 'lucide-react';
import { AttendanceType, User, SchoolConfig, AttendanceRecord, AttendanceStatus } from '../types';
import CameraView, { CameraViewHandle } from './CameraView';
import { calculateDistance } from '../utils';
import { verifyFace } from '../services/geminiService';

interface AttendanceMenuProps {
  user: User;
  school: SchoolConfig;
  onSuccess: (record: AttendanceRecord) => void;
  onBack: () => void;
}

const AttendanceMenu: React.FC<AttendanceMenuProps> = ({ user, school, onSuccess, onBack }) => {
  const [location, setLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingType, setPendingType] = useState<AttendanceType | null>(null);
  const cameraRef = useRef<CameraViewHandle>(null);

  useEffect(() => {
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setLocation({ lat: latitude, lng: longitude });
        const dist = calculateDistance(latitude, longitude, school.centerLat, school.centerLng);
        setDistance(dist);
      },
      (err) => {
        setError("Gagal mendapatkan lokasi. Pastikan GPS aktif.");
        console.error(err);
      },
      { enableHighAccuracy: true }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [school]);

  const handleAttendanceClick = (type: AttendanceType) => {
    if (distance === null || distance > school.radiusInMeters) {
      setError("Anda berada di luar radius sekolah.");
      return;
    }
    setPendingType(type);
    setError(null);
    cameraRef.current?.capture();
  };

  const handleFaceCapture = async (base64: string) => {
    if (!user.faceDescriptor) {
      setError("Wajah belum terdaftar. Silakan hubungi admin.");
      return;
    }

    setIsVerifying(true);
    setError(null);
    try {
      const isMatch = await verifyFace(base64, user.faceDescriptor);
      if (isMatch && pendingType) {
        const now = new Date();
        const hour = now.getHours();
        const minute = now.getMinutes();
        
        let status = AttendanceStatus.PRESENT;
        
        if (school.lateThreshold) {
          const [thresholdHour, thresholdMinute] = school.lateThreshold.split(':').map(Number);
          if (hour > thresholdHour || (hour === thresholdHour && minute > thresholdMinute)) {
            status = AttendanceStatus.LATE;
          }
        }

        const record: AttendanceRecord = {
          id: Math.random().toString(36).substr(2, 9),
          userId: user.id,
          timestamp: Date.now(),
          status,
          type: pendingType,
          location: location!,
          photo: base64
        };
        onSuccess(record);
      } else {
        setError("Wajah tidak dikenali. Silakan coba lagi.");
      }
    } catch (e) {
      setError("Terjadi kesalahan saat verifikasi.");
    } finally {
      setIsVerifying(false);
      setPendingType(null);
    }
  };

  const isWithinRadius = distance !== null && distance <= school.radiusInMeters;

  return (
    <div className="space-y-6 py-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack}
          className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
        >
          <div className="flex items-center gap-2 font-bold text-sm">
            <span className="text-lg">←</span> Kembali
          </div>
        </button>
      </div>

      <div className="text-center space-y-1">
        <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Presensi Kehadiran</h2>
        <p className="text-slate-500 text-xs font-medium">Verifikasi wajah & lokasi real-time</p>
      </div>

      {/* Camera View at Top */}
      <div className="max-w-sm mx-auto">
        <CameraView 
          ref={cameraRef}
          onCapture={handleFaceCapture} 
          isLoading={isVerifying}
          hideButton={true}
        />
      </div>

      {error && (
        <div className="p-4 bg-rose-50 text-rose-600 rounded-[1.5rem] flex items-center gap-3 text-xs font-bold animate-shake mx-auto max-w-sm border border-rose-100">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Buttons Side-by-Side */}
      <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
        <button
          disabled={isVerifying || !isWithinRadius}
          onClick={() => handleAttendanceClick(AttendanceType.CLOCK_IN)}
          className="group bg-white p-5 rounded-[2rem] border-2 border-transparent hover:border-blue-500 shadow-xl shadow-slate-200/50 transition-all active:scale-95 text-center disabled:opacity-50"
        >
          <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mx-auto mb-2 group-hover:scale-110 transition-transform">
            <LogIn className="w-6 h-6" />
          </div>
          <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Absen Masuk</h3>
        </button>

        <button
          disabled={isVerifying || !isWithinRadius}
          onClick={() => handleAttendanceClick(AttendanceType.CLOCK_OUT)}
          className="group bg-white p-5 rounded-[2rem] border-2 border-transparent hover:border-rose-500 shadow-xl shadow-slate-200/50 transition-all active:scale-95 text-center disabled:opacity-50"
        >
          <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-600 mx-auto mb-2 group-hover:scale-110 transition-transform">
            <LogOut className="w-6 h-6" />
          </div>
          <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Absen Pulang</h3>
        </button>
      </div>

      {/* Location Verification below buttons */}
      <div className="max-w-sm mx-auto bg-white p-5 rounded-[2rem] shadow-lg shadow-slate-200/40 border border-slate-50 space-y-3">
        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
          <span className="text-slate-400">Status Lokasi:</span>
          {distance === null ? (
            <span className="animate-pulse text-slate-400 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Mencari...
            </span>
          ) : isWithinRadius ? (
            <span className="text-emerald-500 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Dalam Area
            </span>
          ) : (
            <span className="text-rose-500 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> Luar Area
            </span>
          )}
        </div>
        
        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
           <div 
             className={`h-full transition-all duration-1000 ${isWithinRadius ? 'bg-emerald-500' : 'bg-rose-500'}`}
             style={{ width: distance === null ? '0%' : `${Math.min((distance / school.radiusInMeters) * 100, 100)}%` }}
           />
        </div>
        
        {distance !== null && (
           <p className="text-[9px] text-center text-slate-400 font-bold uppercase tracking-tighter">
             Jarak: {Math.round(distance)}m dari sekolah (Maks: {school.radiusInMeters}m)
           </p>
        )}
      </div>
    </div>
  );
};

export default AttendanceMenu;
