
import React, { useState, useRef } from 'react';
import { Bell, Clock, Info, Save, ArrowLeft, ToggleLeft, ToggleRight, LogOut, User as UserIcon, Camera, Mail, Edit3 } from 'lucide-react';
import { User, NotificationSettings } from '../types';
import ConfirmationModal from './ConfirmationModal';

interface SettingsViewProps {
  user: User;
  onSave: (updatedUser: User) => void;
  onBack: () => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ user, onSave, onBack }) => {
  const [activeSection, setActiveSection] = useState<'PROFILE' | 'NOTIFICATIONS'>('PROFILE');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profileData, setProfileData] = useState({
    name: user.name,
    email: user.email,
    profileImage: user.profileImage || '',
  });

  const [notifSettings, setNotifSettings] = useState<NotificationSettings>(
    user.notificationSettings || {
      attendanceReminders: true,
      schoolAnnouncements: true,
      reminderTime: '07:00',
    }
  );

  const handleToggle = (key: keyof NotificationSettings) => {
    if (typeof notifSettings[key] === 'boolean') {
      setNotifSettings({ ...notifSettings, [key]: !notifSettings[key] });
    }
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNotifSettings({ ...notifSettings, reminderTime: e.target.value });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setProfileData({ ...profileData, profileImage: base64 });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    const updatedUser: User = {
      ...user,
      name: profileData.name,
      email: profileData.email,
      profileImage: profileData.profileImage,
      notificationSettings: notifSettings,
    };
    onSave(updatedUser);
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-2xl font-bold text-slate-800">Pengaturan</h2>
      </div>

      {/* Tabs */}
      <div className="flex p-1 bg-slate-100 rounded-2xl gap-1">
        <button 
          onClick={() => setActiveSection('PROFILE')}
          className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${activeSection === 'PROFILE' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Data Profil
        </button>
        <button 
          onClick={() => setActiveSection('NOTIFICATIONS')}
          className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${activeSection === 'NOTIFICATIONS' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Notifikasi
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8">
          {activeSection === 'PROFILE' ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Profile Image Section */}
              <div className="flex flex-col items-center">
                <div className="relative group">
                  <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-slate-50 shadow-inner bg-slate-100 flex items-center justify-center">
                    {profileData.profileImage ? (
                      <img src={`data:image/jpeg;base64,${profileData.profileImage}`} className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon className="w-12 h-12 text-slate-300" />
                    )}
                  </div>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 bg-blue-600 text-white p-2.5 rounded-full shadow-lg hover:bg-blue-700 transition-all active:scale-90"
                  >
                    <Camera className="w-5 h-5" />
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleImageUpload} 
                    accept="image/*" 
                    className="hidden" 
                  />
                </div>
                <p className="mt-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Foto Profil</p>
              </div>

              {/* Form Fields */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Nama Lengkap</label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <UserIcon className="w-5 h-5" />
                    </div>
                    <input 
                      type="text" 
                      value={profileData.name}
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700"
                      placeholder="Masukkan nama lengkap"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Alamat Email</label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Mail className="w-5 h-5" />
                    </div>
                    <input 
                      type="email" 
                      value={profileData.email}
                      onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700"
                      placeholder="Masukkan email"
                    />
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 shadow-sm">
                    <Edit3 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Peran Akun</p>
                    <p className="text-sm font-black text-slate-800">{user.role}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Attendance Reminders */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                    <Bell className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Pengingat Presensi</h3>
                    <p className="text-sm text-slate-500">Dapatkan notifikasi untuk melakukan presensi tepat waktu.</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleToggle('attendanceReminders')}
                  className="text-blue-600 transition-transform active:scale-90"
                >
                  {notifSettings.attendanceReminders ? (
                    <ToggleRight className="w-10 h-10" />
                  ) : (
                    <ToggleLeft className="w-10 h-10 text-slate-300" />
                  )}
                </button>
              </div>

              {/* Reminder Time */}
              {notifSettings.attendanceReminders && (
                <div className="pl-16 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <Clock className="w-5 h-5 text-slate-400" />
                    <div className="flex-1">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Waktu Pengingat</p>
                      <input 
                        type="time" 
                        value={notifSettings.reminderTime}
                        onChange={handleTimeChange}
                        className="bg-transparent font-bold text-slate-800 focus:outline-none w-full"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="h-[1px] bg-slate-100" />

              {/* School Announcements */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
                    <Info className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Pengumuman Sekolah</h3>
                    <p className="text-sm text-slate-500">Dapatkan info terbaru seputar kegiatan sekolah.</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleToggle('schoolAnnouncements')}
                  className="text-amber-600 transition-transform active:scale-90"
                >
                  {notifSettings.schoolAnnouncements ? (
                    <ToggleRight className="w-10 h-10" />
                  ) : (
                    <ToggleLeft className="w-10 h-10 text-slate-300" />
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Action */}
        <div className="p-8 bg-slate-50 border-t border-slate-100">
          <button 
            onClick={handleSave}
            className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-[0.98]"
          >
            <Save className="w-5 h-5" />
            Simpan Perubahan
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
