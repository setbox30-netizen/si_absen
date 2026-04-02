
import React, { useMemo } from 'react';
import { User, AttendanceRecord, AttendanceStatus, UserRole, AttendanceType } from '../types';
import { 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Calendar, 
  MapPin, 
  User as UserIcon,
  TrendingUp,
  Award,
  Users,
  UserCheck,
  UserX,
  AlertTriangle,
  LogIn,
  LogOut as LogOutIcon
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

interface DashboardProps {
  user: User;
  records: AttendanceRecord[];
  allUsers?: User[];
}

const Dashboard: React.FC<DashboardProps> = ({ user, records, allUsers = [] }) => {
  const isAdmin = user.role === UserRole.ADMIN;

  const stats = useMemo(() => {
    if (isAdmin && allUsers.length > 0) {
      const teachers = allUsers.filter(u => u.role === UserRole.TEACHER);
      const students = allUsers.filter(u => u.role === UserRole.STUDENT);

      const teacherRecords = records.filter(r => teachers.some(t => t.id === r.userId));
      const studentRecords = records.filter(r => students.some(s => s.id === r.userId));

      const guruHadir = teacherRecords.filter(r => r.status === AttendanceStatus.PRESENT).length;
      const siswaHadir = studentRecords.filter(r => r.status === AttendanceStatus.PRESENT).length;
      const siswaTerlambat = studentRecords.filter(r => r.status === AttendanceStatus.LATE).length;
      const guruTerlambat = teacherRecords.filter(r => r.status === AttendanceStatus.LATE).length;
      const alpaTotal = records.filter(r => r.status === AttendanceStatus.ABSENT).length;

      return {
        guruHadir,
        siswaHadir,
        siswaTerlambat,
        guruTerlambat,
        alpaTotal,
        isAdmin: true
      };
    }

    const present = records.filter(r => r.status === AttendanceStatus.PRESENT).length;
    const late = records.filter(r => r.status === AttendanceStatus.LATE).length;
    const absent = records.filter(r => r.status === AttendanceStatus.ABSENT).length;
    return { present, late, absent, total: records.length || 1, isAdmin: false };
  }, [records, allUsers, isAdmin]);

  const pieData = useMemo(() => {
    if (stats.isAdmin) {
      return [
        { name: 'Guru Hadir', value: stats.guruHadir, color: '#10b981' },
        { name: 'Siswa Hadir', value: stats.siswaHadir, color: '#3b82f6' },
        { name: 'Siswa Terlambat', value: stats.siswaTerlambat, color: '#f59e0b' },
        { name: 'Guru Terlambat', value: stats.guruTerlambat, color: '#8b5cf6' },
        { name: 'Alpa', value: stats.alpaTotal, color: '#ef4444' },
      ];
    }
    return [
      { name: 'Tepat Waktu', value: stats.present, color: '#10b981' },
      { name: 'Terlambat', value: stats.late, color: '#f59e0b' },
      { name: 'Alpa', value: stats.absent, color: '#ef4444' },
    ];
  }, [stats]);

  const recentHistory = [...records].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);

  return (
    <div className="space-y-6 pb-24">
      {/* Welcome Card */}
      <div className="relative overflow-hidden bg-blue-900 rounded-3xl p-8 text-white shadow-2xl border border-white/5">
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black mb-2 leading-tight break-words tracking-tight">Halo, {user.name}! 👋</h2>
            <p className="text-blue-100/80 font-medium max-w-md text-sm sm:text-base leading-relaxed">
              {isAdmin 
                ? 'Selamat datang di panel kontrol. Pantau kehadiran sekolah hari ini.'
                : 'Sudahkah kamu melakukan presensi hari ini? Tetap disiplin ya!'}
            </p>
          </div>
          <div className="hidden md:block">
             <div className="w-24 h-24 bg-white/20 backdrop-blur-lg rounded-full flex items-center justify-center">
                <UserIcon className="w-12 h-12" />
             </div>
          </div>
        </div>
        {/* Decorative Circles */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-blue-400/20 rounded-full blur-3xl" />
      </div>

      {/* Quick Stats */}
      <div className={`grid gap-4 ${isAdmin ? 'grid-cols-2 lg:grid-cols-5' : 'grid-cols-2 md:grid-cols-4'}`}>
        {isAdmin ? (
          <>
            {[
              { label: 'Guru Hadir', value: stats.guruHadir, icon: UserCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
              { label: 'Siswa Hadir', value: stats.siswaHadir, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
              { label: 'Siswa Terlambat', value: stats.siswaTerlambat, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
              { label: 'Guru Terlambat', value: stats.guruTerlambat, icon: AlertTriangle, color: 'text-violet-600', bg: 'bg-violet-50' },
              { label: 'Alpa Total', value: stats.alpaTotal, icon: UserX, color: 'text-rose-600', bg: 'bg-rose-50' },
            ].map((item, idx) => (
              <div key={idx} className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100">
                <div className={`${item.bg} ${item.color} w-10 h-10 rounded-2xl flex items-center justify-center mb-3`}>
                  <item.icon className="w-5 h-5" />
                </div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">{item.label}</p>
                <p className="text-2xl font-black text-slate-800">{item.value}</p>
              </div>
            ))}
          </>
        ) : (
          [
            { label: 'Kehadiran', value: `${Math.round((stats.present / stats.total) * 100)}%`, icon: Award, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: 'Hadir', value: stats.present, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: 'Terlambat', value: stats.late, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
            { label: 'Alpa', value: stats.absent, icon: XCircle, color: 'text-rose-600', bg: 'bg-rose-50' },
          ].map((item, idx) => (
            <div key={idx} className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100">
              <div className={`${item.bg} ${item.color} w-10 h-10 rounded-2xl flex items-center justify-center mb-3`}>
                <item.icon className="w-5 h-5" />
              </div>
              <p className="text-slate-500 text-sm">{item.label}</p>
              <p className="text-2xl font-bold text-slate-800">{item.value}</p>
            </div>
          ))
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart View */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              Ringkasan Bulanan
            </h3>
            <span className="text-xs text-slate-400 font-medium px-3 py-1 bg-slate-100 rounded-full">Oktober 2024</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-2">
            {pieData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-xs text-slate-500 font-medium">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* History List */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              Riwayat Terakhir
            </h3>
          </div>
          <div className="space-y-4">
            {recentHistory.length === 0 ? (
              <div className="text-center py-10">
                <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Clock className="text-slate-300" />
                </div>
                <p className="text-slate-400 text-sm">Belum ada riwayat</p>
              </div>
            ) : (
              recentHistory.map((record) => (
                <div key={record.id} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                    <img src={`data:image/jpeg;base64,${record.photo}`} className="w-full h-full object-cover" alt="Profile" />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-bold text-slate-800 truncate">
                      {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      <span className="ml-2 text-[10px] font-black text-blue-500 uppercase tracking-widest">
                        {record.type === AttendanceType.CLOCK_IN ? 'Masuk' : 'Pulang'}
                      </span>
                    </p>
                    <p className="text-xs text-slate-400 truncate flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {new Date(record.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    record.status === AttendanceStatus.PRESENT ? 'bg-emerald-100 text-emerald-600' :
                    record.status === AttendanceStatus.LATE ? 'bg-amber-100 text-amber-600' :
                    'bg-rose-100 text-rose-600'
                  }`}>
                    {record.status}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
