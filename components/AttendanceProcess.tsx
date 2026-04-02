
import React, { useState, useEffect } from 'react';
import { MapPin, ShieldCheck, AlertCircle, ArrowLeft, Clock } from 'lucide-react';
import CameraView from './CameraView';
import { calculateDistance } from '../utils';
import { SchoolConfig, User, AttendanceStatus, AttendanceRecord, AttendanceType } from '../types';
import { verifyFace } from '../services/geminiService';

interface AttendanceProcessProps {
  user: User;
  school: SchoolConfig;
  attendanceType: AttendanceType;
  onSuccess: (record: AttendanceRecord) => void;
  onCancel: () => void;
}

const AttendanceProcess: React.FC<AttendanceProcessProps> = ({ user, school, attendanceType, onSuccess, onCancel }) => {
  const [step, setStep] = useState<'LOCATION' | 'FACE'>('LOCATION');
  const [location, setLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (step === 'LOCATION') {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setLocation({ lat: latitude, lng: longitude });
          const dist = calculateDistance(latitude, longitude, school.centerLat, school.centerLng);
          setDistance(dist);
        },
        (err) => {
          setError("Gagal mendapatkan lokasi. Pastikan GPS aktif.");
          console.error(err);
        }
      );
    }
  }, [step, school]);

  const handleFaceCapture = async (base64: string) => {
    if (!user.faceDescriptor) {
      setError("Wajah belum terdaftar. Silakan hubungi admin.");
      return;
    }

    setIsVerifying(true);
    setError(null);
    try {
      // Re-verify location just before submission for strictness
      const dist = calculateDistance(location?.lat || 0, location?.lng || 0, school.centerLat, school.centerLng);
      if (dist > school.radiusInMeters) {
        setError(`Kamu berada di luar area ${school.name} (${Math.round(dist)}m). Silakan kembali ke area sekolah.`);
        setIsVerifying(false);
        return;
      }

      const isMatch = await verifyFace(base64, user.faceDescriptor);
      if (isMatch) {
        // Attendance logic
        const now = new Date();
        const hour = now.getHours();
        const minute = now.getMinutes();
        
        let status = AttendanceStatus.PRESENT;
        
        // Use lateThreshold from school config
        if (school.lateThreshold) {
          const [thresholdHour, thresholdMinute] = school.lateThreshold.split(':').map(Number);
          if (hour > thresholdHour || (hour === thresholdHour && minute > thresholdMinute)) {
            status = AttendanceStatus.LATE;
          }
        }

        // Check if it's within allowed time window (optional but good)
        if (attendanceType === AttendanceType.CLOCK_IN && school.startTime) {
          const [startHour, startMinute] = school.startTime.split(':').map(Number);
          if (hour < startHour || (hour === startHour && minute < startMinute)) {
            setError(`Belum waktunya absen masuk. Jam masuk: ${school.startTime}`);
            setIsVerifying(false);
            return;
          }
        }

        if (attendanceType === AttendanceType.CLOCK_OUT && school.endTime) {
          const [endHour, endMinute] = school.endTime.split(':').map(Number);
          if (hour < endHour || (hour === endHour && minute < endMinute)) {
            setError(`Belum waktunya absen pulang. Jam pulang: ${school.endTime}`);
            setIsVerifying(false);
            return;
          }
        }

        const record: AttendanceRecord = {
          id: Math.random().toString(36).substr(2, 9),
          userId: user.id,
          timestamp: Date.now(),
          status,
          type: attendanceType,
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
    }
  };

  const isWithinRadius = distance !== null && distance <= school.radiusInMeters;

  const getTimeStatus = () => {
    const now = new Date();
    const hour = now.getHours();
    const minute = now.getMinutes();

    if (attendanceType === AttendanceType.CLOCK_IN && school.startTime) {
      const [startHour, startMinute] = school.startTime.split(':').map(Number);
      if (hour < startHour || (hour === startHour && minute < startMinute)) {
        return { isValid: false, message: `Belum waktunya absen masuk (Jam: ${school.startTime})` };
      }
    }

    if (attendanceType === AttendanceType.CLOCK_OUT && school.endTime) {
      const [endHour, endMinute] = school.endTime.split(':').map(Number);
      if (hour < endHour || (hour === endHour && minute < endMinute)) {
        return { isValid: false, message: `Belum waktunya absen pulang (Jam: ${school.endTime})` };
      }
    }

    return { isValid: true, message: null };
  };

  const timeStatus = getTimeStatus();
  const canProceed = isWithinRadius && timeStatus.isValid;

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <button onClick={onCancel} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-slate-600" />
        </button>
        <h2 className="text-xl font-bold text-slate-800">
          {attendanceType === AttendanceType.CLOCK_IN ? 'Absensi Masuk' : 'Absensi Pulang'}
        </h2>
        <div className="w-10" />
      </div>

      {step === 'LOCATION' && (
        <div className="space-y-6">
          <div className="text-center">
             <div className="bg-blue-100 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4 text-blue-600">
                <MapPin className="w-10 h-10" />
             </div>
             <h3 className="text-2xl font-bold text-slate-800">Verifikasi Lokasi</h3>
             <p className="text-slate-500 mt-2">Pastikan kamu berada di area {school.name}</p>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
            <div className="flex justify-between items-center text-sm font-medium">
              <span className="text-slate-500">Status Radius:</span>
              {distance === null ? (
                <span className="animate-pulse text-slate-400">Mencari lokasi...</span>
              ) : isWithinRadius ? (
                <span className="text-emerald-500 flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" /> Dalam Area
                </span>
              ) : (
                <span className="text-rose-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" /> Di Luar Area
                </span>
              )}
            </div>
            
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
               <div 
                 className={`h-full transition-all duration-1000 ${isWithinRadius ? 'bg-emerald-500' : 'bg-rose-500'}`}
                 style={{ width: distance === null ? '0%' : `${Math.min((distance / school.radiusInMeters) * 100, 100)}%` }}
               />
            </div>
            
            {distance !== null && (
               <p className="text-xs text-center text-slate-400">
                 Jarak saat ini: <span className="font-bold">{Math.round(distance)} meter</span> dari titik pusat.
               </p>
            )}
          </div>

          <div className="space-y-3">
            {!timeStatus.isValid && (
              <div className="p-4 bg-amber-50 text-amber-700 rounded-2xl flex items-center gap-3 text-sm font-medium border border-amber-100 animate-in fade-in slide-in-from-top-2">
                <Clock className="w-5 h-5 flex-shrink-0" />
                {timeStatus.message}
              </div>
            )}
            
            <button
              disabled={!canProceed}
              onClick={() => setStep('FACE')}
              className="w-full bg-blue-600 text-white py-4 rounded-3xl font-bold shadow-xl shadow-blue-200 disabled:opacity-50 disabled:shadow-none hover:bg-blue-700 transition-all"
            >
              Lanjutkan Verifikasi Wajah
            </button>
          </div>
        </div>
      )}

      {step === 'FACE' && (
        <div className="space-y-6">
          <div className="text-center">
             <h3 className="text-2xl font-bold text-slate-800">Verifikasi Wajah</h3>
             <p className="text-slate-500 mt-2">Scan wajah untuk konfirmasi kehadiran</p>
          </div>

          <CameraView onCapture={handleFaceCapture} isLoading={isVerifying} />

          {error && (
            <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl flex items-center gap-3 text-sm animate-shake">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="flex justify-center">
             <div className="bg-white/80 backdrop-blur-md px-6 py-3 rounded-full border border-slate-100 shadow-sm flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
                <span className="text-xs font-medium text-slate-600">AI Identity Verification Active</span>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceProcess;
