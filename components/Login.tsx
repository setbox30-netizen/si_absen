
import React, { useState } from 'react';
import { User, UserRole, SchoolConfig } from '../types';
import { LogIn, Mail, Lock, Sparkles, ArrowRight } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
  onNavigateToRegister: () => void;
  allUsers: User[];
  school?: SchoolConfig;
}

const Login: React.FC<LoginProps> = ({ onLogin, onNavigateToRegister, allUsers, school }) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Mock login delay
    setTimeout(() => {
      const foundUser = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      
      if (foundUser) {
        onLogin(foundUser);
      } else {
        alert("Email tidak terdaftar. Silakan daftar terlebih dahulu.");
      }
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="max-w-md mx-auto py-4 sm:py-8 space-y-6 animate-in fade-in zoom-in-95 duration-500">
      <div className="text-center space-y-1">
         {school?.logo ? (
           <div className="inline-flex p-3 bg-white rounded-3xl shadow-sm border border-slate-100 mb-1">
             <img src={school.logo} alt="School Logo" className="w-14 h-14 object-contain" />
           </div>
         ) : (
           <div className="inline-flex p-3 bg-blue-100 rounded-3xl text-blue-600 mb-1">
             <LogIn className="w-7 h-7" />
           </div>
         )}
         <h1 className="text-2xl font-black text-slate-800 tracking-tight">
           {school?.name || 'PresensiKita'}
         </h1>
         <p className="text-xs text-slate-500">Gunakan email sekolah yang sudah terdaftar</p>
      </div>

      <form onSubmit={handleLogin} className="bg-white p-6 sm:p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/60 space-y-4 border border-slate-100">
        <div className="space-y-1.5">
          <label className="text-sm font-bold text-slate-700 ml-1">Email Sekolah</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              required
              type="email"
              className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-2xl transition-all"
              placeholder="budi@sekolah.sch.id"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
        </div>

        <button 
          type="submit"
          disabled={!email || isLoading}
          className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              Masuk Sekarang
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>

        <div className="pt-4 text-center">
          <p className="text-sm text-slate-500">
            Belum punya akun?{' '}
            <button 
              type="button"
              onClick={onNavigateToRegister}
              className="text-blue-600 font-bold hover:underline"
            >
              Daftar Disini
            </button>
          </p>
        </div>
      </form>
    </div>
  );
};

export default Login;
