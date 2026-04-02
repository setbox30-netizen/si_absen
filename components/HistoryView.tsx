
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AttendanceRecord, User, UserRole, AttendanceStatus, AttendanceType } from '../types';
import { 
  Search, 
  Filter, 
  Calendar, 
  User as UserIcon, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  XCircle,
  ChevronDown,
  X,
  LogIn,
  LogOut,
  Download
} from 'lucide-react';

interface HistoryViewProps {
  user: User | null;
  records: AttendanceRecord[];
  allUsers: User[];
}

const HistoryView: React.FC<HistoryViewProps> = ({ user, records, allUsers }) => {
  const users = allUsers;
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AttendanceStatus>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | AttendanceType>('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const filteredRecords = records.filter(record => {
    const user = users.find(u => u.id === record.userId);
    if (!user) return false;

    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'ALL' || record.status === statusFilter;
    const matchesType = typeFilter === 'ALL' || record.type === typeFilter;
    
    const recordDate = new Date(record.timestamp);
    const matchesStartDate = !startDate || recordDate >= new Date(startDate);
    const matchesEndDate = !endDate || recordDate <= new Date(endDate + 'T23:59:59');

    return matchesSearch && matchesRole && matchesStatus && matchesType && matchesStartDate && matchesEndDate;
  });

  const getStatusBadge = (status: AttendanceStatus) => {
    switch (status) {
      case AttendanceStatus.PRESENT:
        return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case AttendanceStatus.LATE:
        return 'bg-amber-50 text-amber-600 border-amber-100';
      case AttendanceStatus.ABSENT:
        return 'bg-rose-50 text-rose-600 border-rose-100';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  const getStatusIcon = (status: AttendanceStatus) => {
    switch (status) {
      case AttendanceStatus.PRESENT:
        return <CheckCircle2 className="w-3.5 h-3.5" />;
      case AttendanceStatus.LATE:
        return <Clock className="w-3.5 h-3.5" />;
      case AttendanceStatus.ABSENT:
        return <XCircle className="w-3.5 h-3.5" />;
      default:
        return null;
    }
  };

  const resetFilters = () => {
    setRoleFilter('ALL');
    setStatusFilter('ALL');
    setTypeFilter('ALL');
    setStartDate('');
    setEndDate('');
    setSearchTerm('');
  };

  return (
    <div className="space-y-6">
      {/* Search and Main Filter Toggle */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-96 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-brand-500 transition-colors" />
          <input
            type="text"
            placeholder="Cari nama atau email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-12"
          />
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all flex-1 sm:flex-none ${
              showFilters || roleFilter !== 'ALL' || statusFilter !== 'ALL' || typeFilter !== 'ALL' || startDate || endDate
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-100' 
                : 'bg-white/50 backdrop-blur-md text-slate-600 border border-white hover:bg-white'
            }`}
          >
            <Filter className="w-4 h-4" />
            Filter
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
          <button className="p-4 bg-white/50 backdrop-blur-md rounded-2xl text-slate-600 border border-white hover:text-brand-600 transition-all active:scale-90">
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Advanced Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div 
            initial={{ opacity: 0, height: 0, y: -20 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -20 }}
            className="overflow-hidden"
          >
            <div className="glass-card p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Peran</label>
                  <select 
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value as any)}
                    className="input-field py-3"
                  >
                    <option value="ALL">Semua Peran</option>
                    <option value={UserRole.STUDENT}>Siswa</option>
                    <option value={UserRole.TEACHER}>Guru</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Status</label>
                  <select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="input-field py-3"
                  >
                    <option value="ALL">Semua Status</option>
                    <option value={AttendanceStatus.PRESENT}>Hadir</option>
                    <option value={AttendanceStatus.LATE}>Terlambat</option>
                    <option value={AttendanceStatus.ABSENT}>Izin/Alpa</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Tipe</label>
                  <select 
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value as any)}
                    className="input-field py-3"
                  >
                    <option value="ALL">Semua Tipe</option>
                    <option value={AttendanceType.CLOCK_IN}>Masuk</option>
                    <option value={AttendanceType.CLOCK_OUT}>Pulang</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Dari Tanggal</label>
                  <input 
                    type="date" 
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="input-field py-3" 
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Sampai Tanggal</label>
                  <input 
                    type="date" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="input-field py-3" 
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button 
                  onClick={resetFilters}
                  className="flex items-center gap-2 text-slate-400 hover:text-rose-500 font-black text-[10px] uppercase tracking-widest transition-colors"
                >
                  <X className="w-4 h-4" />
                  Reset Semua Filter
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Pengguna</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Tipe</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Waktu & Tanggal</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Lokasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record, index) => {
                  const recordUser = users.find(u => u.id === record.userId);
                  return (
                    <motion.tr 
                      key={record.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-brand-50/30 transition-colors group cursor-pointer"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-brand-600 font-black shadow-sm border border-brand-100 overflow-hidden">
                            {recordUser?.profileImage ? (
                              <img src={`data:image/jpeg;base64,${recordUser.profileImage}`} className="w-full h-full object-cover" />
                            ) : (
                              recordUser?.name.charAt(0)
                            )}
                          </div>
                          <div>
                            <div className="font-black text-slate-800 text-sm tracking-tight">{recordUser?.name}</div>
                            <div className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{recordUser?.role}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${
                          record.type === AttendanceType.CLOCK_IN 
                            ? 'bg-brand-50 text-brand-600 border-brand-100' 
                            : 'bg-slate-50 text-slate-600 border-slate-100'
                        }`}>
                          {record.type === AttendanceType.CLOCK_IN ? <LogIn className="w-3 h-3" /> : <LogOut className="w-3 h-3" />}
                          {record.type === AttendanceType.CLOCK_IN ? 'Masuk' : 'Pulang'}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="font-black text-slate-700 text-xs flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1.5 mt-0.5">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(record.timestamp).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${getStatusBadge(record.status)}`}>
                          {getStatusIcon(record.status)}
                          {record.status === AttendanceStatus.PRESENT ? 'Hadir' : 
                           record.status === AttendanceStatus.LATE ? 'Terlambat' : 'Izin'}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-1.5 text-slate-400 group-hover:text-brand-600 transition-colors">
                          <MapPin className="w-4 h-4" />
                          <span className="text-[10px] font-black uppercase tracking-widest">
                            {record.location.lat.toFixed(4)}, {record.location.lng.toFixed(4)}
                          </span>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-20 h-20 rounded-[2rem] bg-slate-50 flex items-center justify-center text-slate-200 shadow-inner">
                        <Search className="w-10 h-10" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-slate-800 font-black uppercase tracking-widest text-xs">Tidak Ada Data</p>
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Coba sesuaikan filter pencarian kamu</p>
                      </div>
                      <button 
                        onClick={resetFilters}
                        className="text-brand-600 font-black text-[10px] uppercase tracking-widest hover:text-brand-700 transition-colors"
                      >
                        Bersihkan Filter
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default HistoryView;
