
import React, { useState } from 'react';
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
  LogOut
} from 'lucide-react';

interface AttendanceHistoryProps {
  records: AttendanceRecord[];
  users: User[];
}

const AttendanceHistory: React.FC<AttendanceHistoryProps> = ({ records, users }) => {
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
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama atau email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border border-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-medium"
          />
        </div>
        <button 
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-bold transition-all w-full sm:w-auto ${
            showFilters || roleFilter !== 'ALL' || statusFilter !== 'ALL' || typeFilter !== 'ALL' || startDate || endDate
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' 
              : 'bg-white text-slate-600 border border-slate-100 hover:bg-slate-50'
          }`}
        >
          <Filter className="w-5 h-5" />
          Filter Lanjutan
          <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Advanced Filters Panel */}
      {showFilters && (
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40 animate-in slide-in-from-top-4 duration-300 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Peran</label>
              <select 
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as any)}
                className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700"
              >
                <option value="ALL">Semua Peran</option>
                <option value={UserRole.STUDENT}>Siswa</option>
                <option value={UserRole.TEACHER}>Guru</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Status</label>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700"
              >
                <option value="ALL">Semua Status</option>
                <option value={AttendanceStatus.PRESENT}>Hadir</option>
                <option value={AttendanceStatus.LATE}>Terlambat</option>
                <option value={AttendanceStatus.ABSENT}>Izin/Alpa</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Tipe</label>
              <select 
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as any)}
                className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700"
              >
                <option value="ALL">Semua Tipe</option>
                <option value={AttendanceType.CLOCK_IN}>Masuk</option>
                <option value={AttendanceType.CLOCK_OUT}>Pulang</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Dari Tanggal</label>
              <input 
                type="date" 
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700" 
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Sampai Tanggal</label>
              <input 
                type="date" 
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700" 
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button 
              onClick={resetFilters}
              className="flex items-center gap-2 text-slate-400 hover:text-rose-500 font-bold text-sm transition-colors"
            >
              <X className="w-4 h-4" />
              Reset Semua Filter
            </button>
          </div>
        </div>
      )}

      {/* Results Table */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-slate-400">Pengguna</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-slate-400">Tipe</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-slate-400">Waktu & Tanggal</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-slate-400">Status</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-slate-400">Lokasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record) => {
                  const recordUser = users.find(u => u.id === record.userId);
                  return (
                    <tr key={record.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 font-bold border border-blue-100 shadow-sm">
                            {recordUser?.profileImage ? (
                              <img src={`data:image/jpeg;base64,${recordUser.profileImage}`} className="w-full h-full object-cover rounded-xl" />
                            ) : (
                              recordUser?.name.charAt(0)
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-slate-800">{recordUser?.name}</div>
                            <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{recordUser?.role}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                          record.type === AttendanceType.CLOCK_IN 
                            ? 'bg-blue-50 text-blue-600 border-blue-100' 
                            : 'bg-slate-50 text-slate-600 border-slate-100'
                        }`}>
                          {record.type === AttendanceType.CLOCK_IN ? <LogIn className="w-3.5 h-3.5" /> : <LogOut className="w-3.5 h-3.5" />}
                          {record.type === AttendanceType.CLOCK_IN ? 'Masuk' : 'Pulang'}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-700 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(record.timestamp).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${getStatusBadge(record.status)}`}>
                          {getStatusIcon(record.status)}
                          {record.status === AttendanceStatus.PRESENT ? 'Hadir' : 
                           record.status === AttendanceStatus.LATE ? 'Terlambat' : 'Izin'}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-1.5 text-slate-500 hover:text-blue-600 transition-colors cursor-pointer">
                          <MapPin className="w-4 h-4" />
                          <span className="text-xs font-bold">
                            {record.location.lat.toFixed(4)}, {record.location.lng.toFixed(4)}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-300">
                        <Search className="w-8 h-8" />
                      </div>
                      <p className="text-slate-400 font-bold">Tidak ada rekaman ditemukan</p>
                      <button 
                        onClick={resetFilters}
                        className="text-blue-600 font-bold text-sm hover:underline"
                      >
                        Bersihkan semua filter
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

export default AttendanceHistory;
