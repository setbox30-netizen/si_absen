
import React, { useState } from 'react';
import { UserRole, User } from '../types';
import CameraView from './CameraView';
import { analyzeFace } from '../services/geminiService';
import { User as UserIcon, Shield, Sparkles } from 'lucide-react';

interface RegistrationProps {
  onComplete: (user: User) => void;
  onNavigateToLogin: () => void;
  classes: string[];
}

const Registration: React.FC<RegistrationProps> = ({ onComplete, onNavigateToLogin, classes }) => {
  const [form, setForm] = useState({ name: '', email: '', role: UserRole.STUDENT, className: '' });
  const [step, setStep] = useState<'FORM' | 'SCAN'>('FORM');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleScan = async (base64: string) => {
    setIsProcessing(true);
    try {
      const descriptor = await analyzeFace(base64);
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        name: form.name,
        email: form.email,
        role: form.role,
        className: form.role === UserRole.STUDENT ? form.className : undefined,
        faceDescriptor: descriptor,
        profileImage: base64,
        schoolId: 'SCHOOL_1'
      };
      onComplete(newUser);
    } catch (e) {
      alert("Gagal menganalisis wajah. Coba lagi.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-8 space-y-8 animate-in fade-in zoom-in-95 duration-500">
      <div className="text-center space-y-2">
         <div className="inline-flex p-4 bg-blue-100 rounded-3xl text-blue-600 mb-2">
            <Sparkles className="w-8 h-8" />
         </div>
         <h1 className="text-3xl font-black text-slate-800 tracking-tight">Selamat Datang!</h1>
         <p className="text-slate-500">Daftarkan diri kamu di PresensiKita</p>
      </div>

      {step === 'FORM' ? (
        <form className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/60 space-y-5 border border-slate-100">
          <div className="space-y-1.5">
            <label className="text-sm font-bold text-slate-700 ml-1">Nama Lengkap</label>
            <input 
              required
              className="w-full bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-2xl p-4 transition-all"
              placeholder="Contoh: Budi Santoso"
              value={form.name}
              onChange={e => setForm({...form, name: e.target.value})}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-bold text-slate-700 ml-1">Email Sekolah</label>
            <input 
              required
              type="email"
              className="w-full bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-2xl p-4 transition-all"
              placeholder="budi@sekolah.sch.id"
              value={form.email}
              onChange={e => setForm({...form, email: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-slate-700 ml-1">Peran</label>
              <select 
                className="w-full bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-2xl p-4 appearance-none transition-all"
                value={form.role}
                onChange={e => setForm({...form, role: e.target.value as UserRole})}
              >
                <option value={UserRole.STUDENT}>Siswa</option>
                <option value={UserRole.TEACHER}>Guru</option>
              </select>
            </div>

            {form.role === UserRole.STUDENT && (
              <div className="space-y-1.5 animate-in slide-in-from-top-2 duration-300">
                <label className="text-sm font-bold text-slate-700 ml-1">Pilih Kelas</label>
                <select 
                  required
                  className="w-full bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-2xl p-4 appearance-none transition-all"
                  value={form.className}
                  onChange={e => setForm({...form, className: e.target.value})}
                >
                  <option value="">Pilih...</option>
                  {classes.map(cls => (
                    <option key={cls} value={cls}>Kelas {cls}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <button 
            type="button"
            disabled={!form.name || !form.email || (form.role === UserRole.STUDENT && !form.className)}
            onClick={() => setStep('SCAN')}
            className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            Lanjut Pendaftaran Wajah
          </button>

          <div className="pt-4 text-center">
            <p className="text-sm text-slate-500">
              Sudah punya akun?{' '}
              <button 
                type="button"
                onClick={onNavigateToLogin}
                className="text-blue-600 font-bold hover:underline"
              >
                Masuk Disini
              </button>
            </p>
          </div>

          <div className="pt-4 flex items-center justify-center gap-2 text-xs text-slate-400 font-medium">
             <Shield className="w-3.5 h-3.5" />
             Data wajah dienkripsi dengan aman
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="text-center">
            <p className="text-slate-600 font-medium mb-1">Ambil Foto Wajah</p>
            <p className="text-xs text-slate-400">Gunakan untuk verifikasi kehadiran setiap hari</p>
          </div>
          <CameraView onCapture={handleScan} isLoading={isProcessing} />
          <button 
            onClick={() => setStep('FORM')}
            className="w-full text-slate-400 hover:text-slate-600 text-sm font-bold transition-colors"
          >
            Kembali ke Formulir
          </button>
        </div>
      )}
    </div>
  );
};

export default Registration;
