
import React, { useState, useEffect } from 'react';
import Registration from './components/Registration';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import AttendanceProcess from './components/AttendanceProcess';
import AttendanceMenu from './components/AttendanceMenu';
import SettingsView from './components/SettingsView';
import AdminDashboard from './components/AdminDashboard';
import { User, AttendanceRecord, SchoolConfig, NotificationSettings, UserRole, AttendanceType } from './types';
import { LayoutGrid, ClipboardCheck, History, Settings, Bell, Shield, LogOut, Users, Download } from 'lucide-react';
import ConfirmationModal from './components/ConfirmationModal';

const DEFAULT_SCHOOL: SchoolConfig = {
  id: 'SCHOOL_1',
  name: 'SMA Negeri 1 Prestasi',
  centerLat: -6.2088, // Example: Jakarta Coordinates
  centerLng: 106.8456,
  radiusInMeters: 100, // 100 meters radius
  startTime: '07:00',
  lateThreshold: '07:30',
  endTime: '15:00',
  classes: ['X-A', 'X-B', 'XI-A', 'XI-B', 'XII-A', 'XII-B']
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [selectedAttendanceType, setSelectedAttendanceType] = useState<AttendanceType | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [schoolConfig, setSchoolConfig] = useState<SchoolConfig>(DEFAULT_SCHOOL);
  const [view, setView] = useState<'DASHBOARD' | 'ATTENDANCE' | 'HISTORY' | 'SETTINGS' | 'ADMIN' | 'LOGIN' | 'REGISTER'>('DASHBOARD');
  const [adminTab, setAdminTab] = useState<'HOME' | 'USERS' | 'PRINT' | 'SCHOOL'>('HOME');
  const [isInitializing, setIsInitializing] = useState(true);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  useEffect(() => {
    // Load local data
    const savedUser = localStorage.getItem('presensi_user');
    const savedRecords = localStorage.getItem('presensi_records');
    const savedAllUsers = localStorage.getItem('presensi_all_users');
    const savedSchoolConfig = localStorage.getItem('presensi_school_config');
    
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      setView(parsedUser.role === UserRole.ADMIN ? 'ADMIN' : 'DASHBOARD');
    } else {
      setView('LOGIN');
    }

    if (savedRecords) setRecords(JSON.parse(savedRecords));
    if (savedAllUsers) {
      const parsedUsers = JSON.parse(savedAllUsers);
      // Ensure admin exists
      if (!parsedUsers.find((u: User) => u.email === 'admin@gmail.com')) {
        const adminUser: User = {
          id: 'ADMIN_1',
          name: 'Administrator',
          email: 'admin@gmail.com',
          role: UserRole.ADMIN,
          schoolId: 'SCHOOL_1'
        };
        const updatedUsers = [adminUser, ...parsedUsers];
        setAllUsers(updatedUsers);
        localStorage.setItem('presensi_all_users', JSON.stringify(updatedUsers));
      } else {
        setAllUsers(parsedUsers);
      }
    } else {
      // Initial setup with admin
      const adminUser: User = {
        id: 'ADMIN_1',
        name: 'Administrator',
        email: 'admin@gmail.com',
        role: UserRole.ADMIN,
        schoolId: 'SCHOOL_1'
      };
      setAllUsers([adminUser]);
      localStorage.setItem('presensi_all_users', JSON.stringify([adminUser]));
    }
    if (savedSchoolConfig) setSchoolConfig(JSON.parse(savedSchoolConfig));
    
    setIsInitializing(false);
  }, []);

  const handleRegistration = (newUser: User) => {
    setUser(newUser);
    localStorage.setItem('presensi_user', JSON.stringify(newUser));
    
    // Add to mock "all users" database
    const updatedAllUsers = [...allUsers, newUser];
    setAllUsers(updatedAllUsers);
    localStorage.setItem('presensi_all_users', JSON.stringify(updatedAllUsers));
    setView(newUser.role === UserRole.ADMIN ? 'ADMIN' : 'DASHBOARD');
  };

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('presensi_user', JSON.stringify(loggedInUser));
    setView(loggedInUser.role === UserRole.ADMIN ? 'ADMIN' : 'DASHBOARD');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('presensi_user');
    setView('LOGIN');
    setIsLogoutModalOpen(false);
  };

  const handleAttendanceSuccess = (record: AttendanceRecord) => {
    if (!selectedAttendanceType) return;
    const newRecord = { ...record, type: selectedAttendanceType };
    const updatedRecords = [newRecord, ...records];
    setRecords(updatedRecords);
    localStorage.setItem('presensi_records', JSON.stringify(updatedRecords));
    setSelectedAttendanceType(null);
    setView('DASHBOARD');
    alert("Presensi Berhasil!");
  };

  const handleSaveNotificationSettings = (settings: NotificationSettings) => {
    if (!user) return;
    const updatedUser = { ...user, notificationSettings: settings };
    setUser(updatedUser);
    localStorage.setItem('presensi_user', JSON.stringify(updatedUser));
    setView('DASHBOARD');
    alert("Pengaturan Notifikasi Disimpan!");
  };

  const handleUpdateSchoolConfig = (config: SchoolConfig) => {
    setSchoolConfig(config);
    localStorage.setItem('presensi_school_config', JSON.stringify(config));
  };

  const handleUpdateUser = (updatedUser: User) => {
    const updatedAllUsers = allUsers.map(u => u.id === updatedUser.id ? updatedUser : u);
    setAllUsers(updatedAllUsers);
    localStorage.setItem('presensi_all_users', JSON.stringify(updatedAllUsers));
    if (user?.id === updatedUser.id) {
      setUser(updatedUser);
      localStorage.setItem('presensi_user', JSON.stringify(updatedUser));
    }
  };

  const handleDeleteUser = (userId: string) => {
    const updatedAllUsers = allUsers.filter(u => u.id !== userId);
    setAllUsers(updatedAllUsers);
    localStorage.setItem('presensi_all_users', JSON.stringify(updatedAllUsers));
    if (user?.id === userId) {
      setUser(null);
      localStorage.removeItem('presensi_user');
    }
  };

  const handleCreateUser = (newUser: User) => {
    const updatedAllUsers = [...allUsers, newUser];
    setAllUsers(updatedAllUsers);
    localStorage.setItem('presensi_all_users', JSON.stringify(updatedAllUsers));
  };

  const isAdmin = user?.role === UserRole.ADMIN;

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex flex-col justify-center">
        {view === 'LOGIN' ? (
          <Login 
            allUsers={allUsers} 
            onLogin={handleLogin} 
            onNavigateToRegister={() => setView('REGISTER')} 
            school={schoolConfig}
          />
        ) : (
          <Registration 
            onComplete={handleRegistration} 
            onNavigateToLogin={() => setView('LOGIN')}
            classes={schoolConfig.classes || []}
          />
        )}
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-slate-50 ${isAdmin ? 'flex flex-col lg:flex-row' : ''}`}>
      {/* Admin Sidebar */}
      {isAdmin && (
        <aside className="lg:w-72 flex-none bg-white border-r border-slate-100 shadow-sm z-50 hidden lg:block">
          <div className="sticky top-0 h-screen flex flex-col p-6">
            <div className="flex items-center justify-between mb-10 px-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-700 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-100">
                  PK
                </div>
                <div>
                  <h1 className="text-lg font-black text-slate-800 tracking-tight leading-none">PresensiKita</h1>
                  <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mt-1">Admin Dashboard</p>
                </div>
              </div>
            </div>

            <nav className="flex-1 space-y-1">
              {[
                { id: 'HOME', label: 'Beranda', icon: LayoutGrid, targetView: 'ADMIN' },
                { id: 'USERS', label: 'Rekap Guru & Siswa', icon: Users, targetView: 'ADMIN' },
                { id: 'PRINT', label: 'Cetak Laporan', icon: Download, targetView: 'ADMIN' },
                { id: 'SCHOOL', label: 'Pengaturan Sekolah', icon: Settings, targetView: 'ADMIN' },
                { id: 'PROFILE', label: 'Pengaturan Profil', icon: Settings, targetView: 'SETTINGS' },
              ].map((item) => {
                const isActive = (view === item.targetView && (item.targetView !== 'ADMIN' || adminTab === item.id));
                
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setView(item.targetView as any);
                      if (item.targetView === 'ADMIN') setAdminTab(item.id as any);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold text-sm transition-all ${
                      isActive 
                        ? 'bg-blue-700 text-white shadow-lg shadow-blue-100' 
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="mt-auto pt-6 border-t border-slate-100">
              <button 
                onClick={() => setIsLogoutModalOpen(true)}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold text-sm text-rose-500 hover:bg-rose-50 transition-all"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>
            </div>
          </div>
        </aside>
      )}

      <div className="flex-1 flex flex-col min-h-screen">
        {!isAdmin && (
          <header className="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-30">
            <div className="max-w-4xl mx-auto px-6 h-20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <div className="w-10 h-10 bg-blue-700 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-100">
                   PK
                 </div>
                 <div>
                    <h1 className="text-xl font-black text-slate-800 tracking-tight">PresensiKita</h1>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{schoolConfig.name}</p>
                 </div>
              </div>
              
              <div className="flex items-center gap-4">
                 <button 
                   onClick={() => setView('SETTINGS')}
                   className={`relative p-2 transition-colors ${view === 'SETTINGS' ? 'text-blue-600' : 'text-slate-400 hover:text-blue-600'}`}
                 >
                   <Bell className="w-6 h-6" />
                   {user.notificationSettings?.attendanceReminders && (
                     <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
                   )}
                 </button>
                 <div className="h-8 w-[1px] bg-slate-200" />
                 <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                       <p className="text-xs font-bold text-slate-800">{user.name}</p>
                       <p className="text-[10px] text-slate-400 uppercase tracking-wider">{user.role}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm">
                       {user.profileImage ? (
                         <img src={`data:image/jpeg;base64,${user.profileImage}`} className="w-full h-full object-cover" />
                       ) : (
                         <div className="w-full h-full bg-blue-50 flex items-center justify-center text-blue-500 font-bold">
                           {user.name.charAt(0)}
                         </div>
                       )}
                    </div>
                 </div>
              </div>
            </div>
          </header>
        )}

        <main className={isAdmin ? 'flex-1 p-6 lg:p-10' : (view === 'ADMIN' ? 'w-full px-6' : 'max-w-4xl mx-auto px-6')}>
        {view === 'DASHBOARD' && (
          <Dashboard 
            user={user} 
            records={records} 
            allUsers={allUsers}
          />
        )}

        {view === 'ATTENDANCE' && (
          <AttendanceMenu 
            user={user}
            school={schoolConfig}
            onSuccess={handleAttendanceSuccess}
            onBack={() => setView('DASHBOARD')}
          />
        )}

        {view === 'SETTINGS' && (
          <SettingsView 
            user={user}
            onSave={handleUpdateUser}
            onBack={() => setView(isAdmin ? 'ADMIN' : 'DASHBOARD')}
          />
        )}

        {view === 'ADMIN' && user.role === UserRole.ADMIN && (
          <AdminDashboard 
            user={user}
            allRecords={records}
            allUsers={allUsers}
            schoolConfig={schoolConfig}
            activeTab={adminTab}
            onTabChange={setAdminTab}
            onUpdateSchool={handleUpdateSchoolConfig}
            onUpdateUser={handleUpdateUser}
            onDeleteUser={handleDeleteUser}
            onCreateUser={handleCreateUser}
          />
        )}
      </main>

      {/* Navigation Bar (Mobile Persistent) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 p-4 pb-8 sm:pb-4 pointer-events-none lg:hidden">
         <div className="max-w-md mx-auto glass rounded-[2rem] p-3 shadow-2xl shadow-blue-100 flex items-center justify-between pointer-events-auto">
            {isAdmin ? (
              <>
                <button 
                  onClick={() => { setView('ADMIN'); setAdminTab('HOME'); }}
                  className={`flex-1 flex flex-col items-center gap-1.5 py-2 transition-all ${view === 'ADMIN' && adminTab === 'HOME' ? 'text-blue-600' : 'text-slate-400'}`}
                >
                   <LayoutGrid className="w-6 h-6" />
                   <span className="text-[10px] font-bold">Beranda</span>
                </button>
                <button 
                  onClick={() => { setView('ADMIN'); setAdminTab('USERS'); }}
                  className={`flex-1 flex flex-col items-center gap-1.5 py-2 transition-all ${view === 'ADMIN' && adminTab === 'USERS' ? 'text-blue-600' : 'text-slate-400'}`}
                >
                   <Users className="w-6 h-6" />
                   <span className="text-[10px] font-bold">Rekap</span>
                </button>
                <button 
                  onClick={() => { setView('ADMIN'); setAdminTab('PRINT'); }}
                  className={`flex-1 flex flex-col items-center gap-1.5 py-2 transition-all ${view === 'ADMIN' && adminTab === 'PRINT' ? 'text-blue-600' : 'text-slate-400'}`}
                >
                   <Download className="w-6 h-6" />
                   <span className="text-[10px] font-bold">Cetak</span>
                </button>
                <button 
                  onClick={() => setView('SETTINGS')}
                  className={`flex-1 flex flex-col items-center gap-1.5 py-2 transition-all ${view === 'SETTINGS' ? 'text-blue-600' : 'text-slate-400'}`}
                >
                   <Settings className="w-6 h-6" />
                   <span className="text-[10px] font-bold">Profil</span>
                </button>
                <button 
                  onClick={() => setIsLogoutModalOpen(true)}
                  className="flex-1 flex flex-col items-center gap-1.5 py-2 text-rose-500 hover:text-rose-600 transition-all"
                >
                   <LogOut className="w-6 h-6" />
                   <span className="text-[10px] font-bold">Logout</span>
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={() => setView('DASHBOARD')}
                  className={`flex-1 flex flex-col items-center gap-1.5 py-2 transition-all ${view === 'DASHBOARD' ? 'text-blue-600' : 'text-slate-400'}`}
                >
                   <LayoutGrid className="w-6 h-6" />
                   <span className="text-[10px] font-bold">Beranda</span>
                </button>
                <button 
                  onClick={() => {
                    setSelectedAttendanceType(null);
                    setView('ATTENDANCE');
                  }}
                  className={`flex-1 flex flex-col items-center gap-1.5 py-2 transition-all ${view === 'ATTENDANCE' ? 'text-blue-600' : 'text-slate-400'}`}
                >
                   <ClipboardCheck className="w-6 h-6" />
                   <span className="text-[10px] font-bold">Absensi</span>
                </button>
                <button 
                  className="flex-1 flex flex-col items-center gap-1.5 py-2 text-slate-400 opacity-50 cursor-not-allowed"
                >
                   <History className="w-6 h-6" />
                   <span className="text-[10px] font-bold">Riwayat</span>
                </button>
                <button 
                  onClick={() => setView('SETTINGS')}
                  className={`flex-1 flex flex-col items-center gap-1.5 py-2 transition-all ${view === 'SETTINGS' ? 'text-blue-600' : 'text-slate-400'}`}
                >
                   <Settings className="w-6 h-6" />
                   <span className="text-[10px] font-bold">Pengaturan</span>
                </button>
                <button 
                  onClick={() => setIsLogoutModalOpen(true)}
                  className="flex-1 flex flex-col items-center gap-1.5 py-2 text-rose-500 hover:text-rose-600 transition-all"
                >
                   <LogOut className="w-6 h-6" />
                   <span className="text-[10px] font-bold">Logout</span>
                </button>
              </>
            )}
         </div>
      </nav>

      </div>

      <ConfirmationModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogout}
        title="Keluar Aplikasi?"
        message="Kamu akan diarahkan kembali ke halaman login. Pastikan semua data sudah tersimpan."
        confirmText="Ya, Keluar"
        cancelText="Batal"
        type="danger"
      />
    </div>
  );
};

export default App;
