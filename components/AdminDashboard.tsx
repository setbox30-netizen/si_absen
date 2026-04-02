
import React, { useState } from 'react';
import { User, AttendanceRecord, SchoolConfig, UserRole, AttendanceStatus } from '../types';
import { 
  Users, 
  Settings, 
  ClipboardList, 
  Search, 
  Filter, 
  Download,
  MapPin,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Shield,
  Printer,
  LayoutGrid,
  UserCheck,
  UserX,
  AlertTriangle,
  FileText,
  Eye,
  ChevronRight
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
  Cell,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import SchoolSettings from './SchoolSettings';
import UserManagement from './UserManagement';
import AttendanceHistory from './AttendanceHistory';

interface AdminDashboardProps {
  user: User;
  allRecords: AttendanceRecord[];
  allUsers: User[];
  schoolConfig: SchoolConfig;
  activeTab: 'HOME' | 'USERS' | 'PRINT' | 'SCHOOL';
  onTabChange: (tab: 'HOME' | 'USERS' | 'PRINT' | 'SCHOOL') => void;
  onUpdateSchool: (config: SchoolConfig) => void;
  onUpdateUser: (user: User) => void;
  onDeleteUser: (userId: string) => void;
  onCreateUser: (user: User) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  user, 
  allRecords, 
  allUsers, 
  schoolConfig, 
  activeTab,
  onTabChange,
  onUpdateSchool,
  onUpdateUser,
  onDeleteUser,
  onCreateUser
}) => {
  const [reportFilter, setReportFilter] = useState<'GURU' | 'SISWA'>('GURU');
  const [selectedClass, setSelectedClass] = useState<string>('X-A');
  const [reportRecords, setReportRecords] = useState<AttendanceRecord[]>([]);
  const [reportType, setReportType] = useState<string>('Rekap Absensi Guru');
  const [dateRange, setDateRange] = useState({
    start: new Date().toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  const [printOptions, setPrintOptions] = useState({
    includeLogo: true,
  });

  const teachers = allUsers.filter(u => u.role === UserRole.TEACHER);
  const students = allUsers.filter(u => u.role === UserRole.STUDENT);

  const stats = React.useMemo(() => {
    const teacherRecords = allRecords.filter(r => teachers.some(t => t.id === r.userId));
    const studentRecords = allRecords.filter(r => students.some(s => s.id === r.userId));

    const guruHadir = teacherRecords.filter(r => r.status === AttendanceStatus.PRESENT).length;
    const siswaHadir = studentRecords.filter(r => r.status === AttendanceStatus.PRESENT).length;
    const siswaTerlambat = studentRecords.filter(r => r.status === AttendanceStatus.LATE).length;
    const guruTerlambat = teacherRecords.filter(r => r.status === AttendanceStatus.LATE).length;
    const alpaTotal = allRecords.filter(r => r.status === AttendanceStatus.ABSENT).length;

    // Chart Data
    const attendanceByStatus = [
      { name: 'Hadir', value: guruHadir + siswaHadir, color: '#10b981' },
      { name: 'Terlambat', value: guruTerlambat + siswaTerlambat, color: '#f59e0b' },
      { name: 'Alpa', value: alpaTotal, color: '#f43f5e' }
    ];

    const weeklyData = [
      { name: 'Sen', hadir: 45, terlambat: 5 },
      { name: 'Sel', hadir: 52, terlambat: 2 },
      { name: 'Rab', hadir: 48, terlambat: 8 },
      { name: 'Kam', hadir: 61, terlambat: 1 },
      { name: 'Jum', hadir: 55, terlambat: 4 },
    ];

    return { guruHadir, siswaHadir, siswaTerlambat, guruTerlambat, alpaTotal, attendanceByStatus, weeklyData };
  }, [allRecords, teachers, students]);

  // Initial report data
  React.useEffect(() => {
    if (activeTab === 'PRINT') {
      handleQuickReport('Laporan Harian');
    }
  }, [activeTab, allRecords]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    const startDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);
    const dates = [];
    let curr = new Date(startDate);
    while (curr <= endDate) {
      dates.push(new Date(curr));
      curr.setDate(curr.getDate() + 1);
    }

    // Determine orientation and paper size based on number of columns
    const totalCols = dates.length + 6; // No, Nama, dates..., Hadir, Izin, Sakit, Alpa
    const orientation = totalCols > 12 ? 'l' : 'p';
    const paperSize = totalCols > 25 ? [215, 330] : 'a4'; // Use F4 (Folio) dimensions if very wide, else A4
    
    const doc = new jsPDF({
      orientation: orientation,
      unit: 'mm',
      format: paperSize
    });
    
    // Add Header
    doc.setFontSize(18);
    doc.text(schoolConfig.name, 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`${reportType} - ${new Date().toLocaleDateString('id-ID')}`, 14, 30);
    
    const targetUsers = reportFilter === 'GURU' 
      ? allUsers.filter(u => u.role === UserRole.TEACHER)
      : allUsers.filter(u => u.role === UserRole.STUDENT && u.className === selectedClass);

    // Prepare table data based on requested format
    // Only show day number for dates
    const tableColumn = ["No", "Nama", ...dates.map(d => d.getDate().toString()), "Hadir", "Izin", "Sakit", "Alpa"];
    
    const tableRows = targetUsers.map((u, index) => {
      const userRecords = reportRecords.filter(r => r.userId === u.id);
      
      const dailyStatus = dates.map(date => {
        const record = userRecords.find(r => new Date(r.timestamp).toLocaleDateString() === date.toLocaleDateString());
        if (!record) return 'X';
        if (record.status === AttendanceStatus.PRESENT || record.status === AttendanceStatus.LATE) return 'V';
        if (record.status === AttendanceStatus.EXCUSED) return 'I';
        if (record.status === AttendanceStatus.SICK) return 'S';
        if (record.status === AttendanceStatus.ABSENT) return 'A';
        return 'X';
      });

      const hadir = userRecords.filter(r => r.status === AttendanceStatus.PRESENT || r.status === AttendanceStatus.LATE).length;
      const izin = userRecords.filter(r => r.status === AttendanceStatus.EXCUSED).length;
      const sakit = userRecords.filter(r => r.status === AttendanceStatus.SICK).length;
      const alpa = userRecords.filter(r => r.status === AttendanceStatus.ABSENT).length;
      
      return [index + 1, u.name, ...dailyStatus, hadir, izin, sakit, alpa];
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 40,
      theme: 'grid',
      headStyles: { 
        fillColor: [99, 102, 241], 
        fontSize: 7, 
        halign: 'center',
        valign: 'middle'
      },
      styles: { 
        fontSize: 6, 
        halign: 'center',
        valign: 'middle',
        cellPadding: 1
      },
      columnStyles: { 
        0: { cellWidth: 8 }, // No
        1: { cellWidth: 'auto', halign: 'left', fontStyle: 'bold' }, // Nama
      },
      didParseCell: (data) => {
        if (data.section === 'body' && data.column.index > 1 && data.column.index < (tableColumn.length - 4)) {
          if (data.cell.text[0] === 'V') data.cell.styles.textColor = [16, 185, 129];
          if (data.cell.text[0] === 'X') data.cell.styles.textColor = [244, 63, 94];
        }
      }
    });

    // Add Signature
    const finalY = (doc as any).lastAutoTable.finalY || 40;
    const pageWidth = doc.internal.pageSize.getWidth();
    const signatureX = pageWidth - 70; // Position on the right side

    doc.setFontSize(10);
    doc.text('Mengetahui,', signatureX, finalY + 20);
    doc.text('Kepala Sekolah', signatureX, finalY + 25);
    doc.text('__________________________', signatureX, finalY + 50);
    doc.text(schoolConfig.name, signatureX, finalY + 55);

    doc.save(`Laporan_${reportType}_${new Date().getTime()}.pdf`);
  };

  const handlePreview = () => {
    // This is handled by the reactive state
    alert("Pratinjau diperbarui berdasarkan data terbaru.");
  };

  const handleQuickReport = (type: string) => {
    setReportType(type);
    const now = new Date();
    let filtered: AttendanceRecord[] = [];

    if (type === 'Laporan Harian') {
      const today = now.toLocaleDateString();
      filtered = allRecords.filter(r => new Date(r.timestamp).toLocaleDateString() === today);
      setDateRange({
        start: now.toISOString().split('T')[0],
        end: now.toISOString().split('T')[0]
      });
    } else if (type === 'Laporan Mingguan') {
      const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      filtered = allRecords.filter(r => new Date(r.timestamp) >= lastWeek);
      setDateRange({
        start: lastWeek.toISOString().split('T')[0],
        end: now.toISOString().split('T')[0]
      });
    } else if (type === 'Laporan Bulanan') {
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      filtered = allRecords.filter(r => new Date(r.timestamp) >= firstDayOfMonth);
      setDateRange({
        start: firstDayOfMonth.toISOString().split('T')[0],
        end: now.toISOString().split('T')[0]
      });
    }

    setReportRecords(filtered);
  };

  const handleCustomFilter = () => {
    const start = new Date(dateRange.start);
    const end = new Date(dateRange.end);
    end.setHours(23, 59, 59, 999);

    const filtered = allRecords.filter(r => {
      const d = new Date(r.timestamp);
      const user = allUsers.find(u => u.id === r.userId);
      const matchesClass = reportFilter === 'GURU' || (user?.role === UserRole.STUDENT && user?.className === selectedClass);
      return d >= start && d <= end && matchesClass;
    });

    setReportType(`Laporan ${reportFilter === 'GURU' ? 'Guru' : `Siswa Kelas ${selectedClass}`}`);
    setReportRecords(filtered);
  };

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <div className="bg-blue-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden border border-white/5">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-blue-500/20 p-2 rounded-xl border border-blue-500/30">
              <Shield className="w-5 h-5 text-blue-400" />
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">Admin Panel</span>
          </div>
          <h2 className="text-3xl font-black mb-2">
            {activeTab === 'HOME' && 'Pusat Kendali Sistem'}
            {activeTab === 'USERS' && 'Manajemen Pengguna'}
            {activeTab === 'PRINT' && 'Laporan Kehadiran'}
            {activeTab === 'SCHOOL' && 'Pengaturan Sekolah'}
          </h2>
          <p className="text-slate-400 font-medium max-w-md">
            {activeTab === 'HOME' && 'Kelola rekap guru, siswa, dan laporan absensi sekolah.'}
            {activeTab === 'USERS' && 'Kelola data guru dan siswa secara efisien.'}
            {activeTab === 'PRINT' && 'Cetak dan kustomisasi laporan presensi.'}
            {activeTab === 'SCHOOL' && 'Konfigurasi parameter sistem sekolah.'}
          </p>
        </div>
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-600/20 rounded-full blur-[100px]" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-violet-600/20 rounded-full blur-[100px]" />
      </div>

      {/* Tab Content */}
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {activeTab === 'HOME' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { label: 'Guru Hadir', value: stats.guruHadir, icon: UserCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                { label: 'Siswa Hadir', value: stats.siswaHadir, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
                { label: 'Siswa Terlambat', value: stats.siswaTerlambat, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
                { label: 'Guru Terlambat', value: stats.guruTerlambat, icon: AlertTriangle, color: 'text-violet-600', bg: 'bg-violet-50' },
                { label: 'Alpa (Total)', value: stats.alpaTotal, icon: UserX, color: 'text-rose-600', bg: 'bg-rose-50' },
              ].map((item, idx) => (
                <div key={idx} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4">
                  <div className={`${item.bg} ${item.color} w-12 h-12 rounded-2xl flex items-center justify-center`}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-400 uppercase tracking-widest">{item.label}</div>
                    <div className="text-2xl font-black text-slate-800">{item.value}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h4 className="font-black text-slate-800">Ringkasan Kehadiran</h4>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Status hari ini</p>
                  </div>
                </div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.attendanceByStatus}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {stats.attendanceByStatus.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h4 className="font-black text-slate-800">Tren Mingguan</h4>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Kehadiran 5 hari terakhir</p>
                  </div>
                </div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.weeklyData}>
                      <defs>
                        <linearGradient id="colorHadir" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700, fill: '#94a3b8' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700, fill: '#94a3b8' }} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Area type="monotone" dataKey="hadir" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorHadir)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 p-8 rounded-[2.5rem] border border-blue-100">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-black text-blue-900">Status Sistem</h4>
                  <p className="text-sm text-blue-600 font-medium">Semua sistem berjalan normal</p>
                </div>
              </div>
              <p className="text-blue-700/70 text-sm leading-relaxed">
                Gunakan menu navigasi di samping untuk mengelola data pengguna, mengonfigurasi pengaturan sekolah, atau mencetak laporan periodik.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'USERS' && (
          <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Guru</div>
                  <div className="text-2xl font-black text-slate-800">{teachers.length}</div>
                </div>
              </div>
              <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-violet-50 flex items-center justify-center text-violet-600">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Siswa</div>
                  <div className="text-2xl font-black text-slate-800">{students.length}</div>
                </div>
              </div>
            </div>

            <UserManagement 
              users={allUsers} 
              records={allRecords}
              onUpdate={onUpdateUser}
              onDelete={onDeleteUser}
              onCreate={onCreateUser}
              classes={schoolConfig.classes || []}
            />
          </div>
        )}

        {activeTab === 'PRINT' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Configuration Panel */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                      <Settings className="w-5 h-5" />
                    </div>
                    <h3 className="font-black text-slate-800">Kustomisasi Laporan</h3>
                  </div>

                    <div className="space-y-6">
                      {/* Report Type Filter */}
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Tipe Laporan</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button 
                            onClick={() => {
                              setReportFilter('GURU');
                              setReportType('Rekap Absensi Guru');
                            }}
                            className={`p-3 rounded-xl border text-xs font-bold transition-all ${reportFilter === 'GURU' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-100 text-slate-500'}`}
                          >
                            Rekap Guru
                          </button>
                          <button 
                            onClick={() => {
                              setReportFilter('SISWA');
                              setReportType('Rekap Absensi Siswa');
                            }}
                            className={`p-3 rounded-xl border text-xs font-bold transition-all ${reportFilter === 'SISWA' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-100 text-slate-500'}`}
                          >
                            Rekap Siswa
                          </button>
                        </div>
                      </div>

                      {reportFilter === 'SISWA' && (
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Pilih Kelas</label>
                          <select 
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                            className="w-full p-3 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700 text-sm"
                          >
                            {(schoolConfig.classes || []).length > 0 ? (
                              schoolConfig.classes?.map(cls => (
                                <option key={cls} value={cls}>Kelas {cls}</option>
                              ))
                            ) : (
                              <option value="">Belum ada kelas</option>
                            )}
                          </select>
                        </div>
                      )}

                      {/* Date Range */}
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Rentang Waktu</label>
                        <div className="grid grid-cols-1 gap-2">
                          <input 
                            type="date" 
                            value={dateRange.start}
                            onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                            className="w-full p-3 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700 text-sm" 
                          />
                          <input 
                            type="date" 
                            value={dateRange.end}
                            onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                            className="w-full p-3 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700 text-sm" 
                          />
                          <button 
                            onClick={handleCustomFilter}
                            className="w-full py-3 bg-blue-600 text-white rounded-xl font-black text-xs shadow-md hover:bg-blue-700 transition-all"
                          >
                            Terapkan Filter
                          </button>
                        </div>
                      </div>

                      {/* Logo Toggle */}
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-slate-400">
                            <MapPin className="w-4 h-4" />
                          </div>
                          <span className="text-sm font-bold text-slate-700">Sertakan Logo Sekolah</span>
                        </div>
                        <button 
                          onClick={() => setPrintOptions(prev => ({ ...prev, includeLogo: !prev.includeLogo }))}
                          className={`w-10 h-6 rounded-full transition-colors relative ${printOptions.includeLogo ? 'bg-blue-600' : 'bg-slate-300'}`}
                        >
                          <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${printOptions.includeLogo ? 'left-5' : 'left-1'}`} />
                        </button>
                      </div>
                    </div>
                </div>
              </div>

              {/* Preview Panel */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm min-h-[600px] flex flex-col">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                        <Search className="w-5 h-5" />
                      </div>
                      <h3 className="font-black text-slate-800">Pratinjau Laporan</h3>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={handleDownloadPDF}
                        className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                      >
                        <Download className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={handlePrint}
                        className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                      >
                        <Printer className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Mock Report Page */}
                  <div className="flex-1 bg-slate-50 rounded-3xl p-8 border border-dashed border-slate-200 overflow-hidden">
                    <div className="bg-white w-full h-full shadow-sm p-8 flex flex-col">
                      {/* Report Header */}
                      <div className="flex items-center justify-between border-bottom pb-6 mb-6 border-b border-slate-100">
                        <div className="flex items-center gap-4">
                          {printOptions.includeLogo && (
                            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-xl">
                              PK
                            </div>
                          )}
                          <div>
                            <h4 className="font-black text-slate-800 uppercase tracking-tight">{schoolConfig.name}</h4>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{reportType}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Tanggal Cetak</p>
                          <p className="text-xs font-black text-slate-800">{new Date().toLocaleDateString('id-ID')}</p>
                        </div>
                      </div>

                      {/* Report Table Mock */}
                      <div className="flex-1 overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[600px]">
                          <thead>
                            <tr className="border-b border-slate-100">
                              <th className="py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">No</th>
                              <th className="py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Nama</th>
                              {(() => {
                                const startDate = new Date(dateRange.start);
                                const endDate = new Date(dateRange.end);
                                const dates = [];
                                let curr = new Date(startDate);
                                while (curr <= endDate) {
                                  dates.push(new Date(curr));
                                  curr.setDate(curr.getDate() + 1);
                                }
                                return dates.map((d, i) => (
                                  <th key={i} className="py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">
                                    {d.getDate()}
                                  </th>
                                ));
                              })()}
                              <th className="py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">H</th>
                              <th className="py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">I</th>
                              <th className="py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">S</th>
                              <th className="py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">A</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(reportFilter === 'GURU' ? teachers : students.filter(s => s.className === selectedClass)).map((u, i) => {
                              const userRecords = reportRecords.filter(r => r.userId === u.id);
                              const hadir = userRecords.filter(r => r.status === AttendanceStatus.PRESENT || r.status === AttendanceStatus.LATE).length;
                              const izin = userRecords.filter(r => r.status === AttendanceStatus.EXCUSED).length;
                              const sakit = userRecords.filter(r => r.status === AttendanceStatus.SICK).length;
                              const alpa = userRecords.filter(r => r.status === AttendanceStatus.ABSENT).length;

                              const startDate = new Date(dateRange.start);
                              const endDate = new Date(dateRange.end);
                              const dates = [];
                              let curr = new Date(startDate);
                              while (curr <= endDate) {
                                dates.push(new Date(curr));
                                curr.setDate(curr.getDate() + 1);
                              }

                              return (
                                <tr key={i} className="border-b border-slate-50">
                                  <td className="py-3 text-xs font-bold text-slate-700">{i + 1}</td>
                                  <td className="py-3 text-xs font-bold text-slate-700">{u.name}</td>
                                  {dates.map((date, idx) => {
                                    const record = userRecords.find(r => new Date(r.timestamp).toLocaleDateString() === date.toLocaleDateString());
                                    return (
                                      <td key={idx} className="py-3 text-center">
                                        {record ? (
                                          (record.status === AttendanceStatus.PRESENT || record.status === AttendanceStatus.LATE) ? (
                                            <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />
                                          ) : (
                                            <span className="text-[10px] font-bold text-slate-400">
                                              {record.status === AttendanceStatus.EXCUSED ? 'I' : 
                                               record.status === AttendanceStatus.SICK ? 'S' : 'A'}
                                            </span>
                                          )
                                        ) : (
                                          <XCircle className="w-4 h-4 text-rose-400 mx-auto" />
                                        )}
                                      </td>
                                    );
                                  })}
                                  <td className="py-3 text-xs text-slate-500 font-medium text-center">{hadir}</td>
                                  <td className="py-3 text-xs text-slate-500 font-medium text-center">{izin}</td>
                                  <td className="py-3 text-xs text-slate-500 font-medium text-center">{sakit}</td>
                                  <td className="py-3 text-xs text-slate-500 font-medium text-center">{alpa}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Report Footer */}
                      <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end items-end">
                        <div className="text-center w-48 border-t border-slate-800 pt-2">
                          <p className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Kepala Sekolah</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-end">
                    <button 
                      onClick={handlePrint}
                      className="flex items-center justify-center gap-2 px-8 py-4 bg-white text-slate-600 border border-slate-100 rounded-2xl font-black hover:bg-slate-50 transition-all active:scale-[0.98]"
                    >
                      <Printer className="w-5 h-5" />
                      Cetak Sekarang
                    </button>
                    <button 
                      onClick={handleDownloadPDF}
                      className="flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-[0.98]"
                    >
                      <Download className="w-5 h-5" />
                      Unduh PDF
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Reports Section */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { title: 'Laporan Harian', desc: 'Rekap hari ini', color: 'bg-blue-500' },
                { title: 'Laporan Mingguan', desc: 'Rekap 7 hari terakhir', color: 'bg-blue-500' },
                { title: 'Laporan Bulanan', desc: 'Rekap bulan ini', color: 'bg-violet-500' },
              ].map((report, idx) => (
                <button 
                  key={idx} 
                  onClick={() => handleQuickReport(report.title)}
                  className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm text-left hover:border-blue-200 transition-all group"
                >
                  <div className={`w-10 h-10 ${report.color} rounded-xl mb-4 flex items-center justify-center text-white shadow-lg`}>
                    <Calendar className="w-5 h-5" />
                  </div>
                  <h4 className="font-black text-slate-800 mb-1">{report.title}</h4>
                  <p className="text-xs text-slate-400 font-bold">{report.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'SCHOOL' && (
          <SchoolSettings 
            config={schoolConfig} 
            onSave={onUpdateSchool} 
          />
        )}
      </div>
    </div>
  );
};


export default AdminDashboard;
