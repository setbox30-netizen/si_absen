
import React, { useState } from 'react';
import { User, UserRole, AttendanceRecord, AttendanceStatus } from '../types';
import { 
  Users, 
  Search, 
  MoreVertical, 
  Trash2, 
  Edit2, 
  UserPlus, 
  ShieldCheck, 
  GraduationCap, 
  Briefcase,
  X,
  Save
} from 'lucide-react';

interface UserManagementProps {
  users: User[];
  records: AttendanceRecord[];
  onUpdate: (user: User) => void;
  onDelete: (userId: string) => void;
  onCreate: (user: User) => void;
  classes: string[];
}

const UserManagement: React.FC<UserManagementProps> = ({ users, records, onUpdate, onDelete, onCreate, classes }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    role: UserRole.STUDENT,
    className: ''
  });

  const [addForm, setAddForm] = useState({
    name: '',
    email: '',
    role: UserRole.STUDENT,
    className: ''
  });

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleEditClick = (user: User) => {
    setEditingUser(user);
    setEditForm({
      name: user.name,
      email: user.email,
      role: user.role,
      className: user.className || ''
    });
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    const updatedUser: User = {
      ...editingUser,
      name: editForm.name,
      email: editForm.email,
      role: editForm.role,
      className: editForm.role === UserRole.STUDENT ? editForm.className : undefined
    };

    onUpdate(updatedUser);
    setIsEditModalOpen(false);
    setEditingUser(null);
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: `USER_${Date.now()}`,
      name: addForm.name,
      email: addForm.email,
      role: addForm.role,
      className: addForm.role === UserRole.STUDENT ? addForm.className : undefined,
      schoolId: 'SCHOOL_1'
    };
    onCreate(newUser);
    setIsAddModalOpen(false);
    setAddForm({ name: '', email: '', role: UserRole.STUDENT, className: '' });
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN: return <ShieldCheck className="w-4 h-4 text-blue-600" />;
      case UserRole.TEACHER: return <Briefcase className="w-4 h-4 text-amber-600" />;
      case UserRole.STUDENT: return <GraduationCap className="w-4 h-4 text-emerald-600" />;
      default: return <Users className="w-4 h-4 text-slate-400" />;
    }
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN: return 'bg-blue-100 text-blue-600';
      case UserRole.TEACHER: return 'bg-amber-100 text-amber-600';
      case UserRole.STUDENT: return 'bg-emerald-100 text-emerald-600';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const getUserStats = (userId: string) => {
    const userRecords = records.filter(r => r.userId === userId);
    if (userRecords.length === 0) return { percentage: 0, lastDate: 'Belum ada' };

    const presentCount = userRecords.filter(r => r.status === AttendanceStatus.PRESENT || r.status === AttendanceStatus.LATE).length;
    const percentage = Math.round((presentCount / userRecords.length) * 100);
    
    const lastRecord = [...userRecords].sort((a, b) => b.timestamp - a.timestamp)[0];
    const lastDate = new Date(lastRecord.timestamp).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

    return { percentage, lastDate };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Cari guru atau siswa..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border border-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-medium"
          />
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <select 
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as any)}
            className="flex-1 sm:flex-none px-4 py-4 bg-white rounded-2xl border border-slate-100 font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
          >
            <option value="ALL">Semua Peran</option>
            <option value={UserRole.TEACHER}>Guru</option>
            <option value={UserRole.STUDENT}>Siswa</option>
            <option value={UserRole.ADMIN}>Admin</option>
          </select>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-[0.98]"
          >
            <UserPlus className="w-5 h-5" />
            Tambah
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredUsers.map((user) => (
          <div key={user.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group relative">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 overflow-hidden border border-slate-200 shadow-inner">
                  {user.profileImage ? (
                    <img src={`data:image/jpeg;base64,${user.profileImage}`} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 font-black text-xl">
                      {user.name.charAt(0)}
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="font-black text-slate-800 text-lg leading-tight">{user.name}</h4>
                  <p className="text-xs text-slate-400 font-bold mt-1">{user.email}</p>
                </div>
              </div>
              <div className="flex gap-1">
                <button 
                  onClick={() => handleEditClick(user)}
                  className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => onDelete(user.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-slate-50">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${getRoleBadge(user.role)}`}>
                {getRoleIcon(user.role)}
                {user.role}
              </div>
              <div className="flex flex-col items-end">
                {user.role === UserRole.STUDENT ? (
                  <>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
                      Terakhir: {getUserStats(user.id).lastDate}
                    </span>
                    <span className="text-sm font-black text-slate-800">{getUserStats(user.id).percentage}%</span>
                  </>
                ) : (
                  <>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Kehadiran</span>
                    <span className="text-sm font-black text-slate-800">{getUserStats(user.id).percentage}%</span>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit User Modal */}
      {isEditModalOpen && editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-slate-100">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                    <Edit2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-800">Edit Pengguna</h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Perbarui informasi akun</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsEditModalOpen(false)}
                  className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-slate-600 transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Nama Lengkap</label>
                  <input 
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700 transition-all"
                    placeholder="Masukkan nama..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Email Sekolah</label>
                  <input 
                    type="email"
                    required
                    value={editForm.email}
                    onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700 transition-all"
                    placeholder="Masukkan email..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Peran Pengguna</label>
                  <select 
                    value={editForm.role}
                    onChange={(e) => setEditForm({...editForm, role: e.target.value as UserRole})}
                    className="w-full px-5 py-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700 transition-all appearance-none"
                  >
                    <option value={UserRole.STUDENT}>Siswa</option>
                    <option value={UserRole.TEACHER}>Guru</option>
                    <option value={UserRole.ADMIN}>Admin</option>
                  </select>
                </div>

                {editForm.role === UserRole.STUDENT && (
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Kelas</label>
                    <select 
                      value={editForm.className}
                      onChange={(e) => setEditForm({...editForm, className: e.target.value})}
                      className="w-full px-5 py-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700 transition-all appearance-none"
                    >
                      <option value="">Pilih Kelas</option>
                      {classes.map(cls => (
                        <option key={cls} value={cls}>Kelas {cls}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="flex-1 px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black hover:bg-slate-200 transition-all active:scale-[0.98]"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-[0.98]"
                  >
                    <Save className="w-5 h-5" />
                    Simpan
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-slate-100">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                    <UserPlus className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-800">Tambah Pengguna</h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Daftarkan guru atau siswa baru</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-slate-600 transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleAddUser} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Nama Lengkap</label>
                  <input 
                    type="text"
                    required
                    value={addForm.name}
                    onChange={(e) => setAddForm({...addForm, name: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700 transition-all"
                    placeholder="Masukkan nama..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Email Sekolah</label>
                  <input 
                    type="email"
                    required
                    value={addForm.email}
                    onChange={(e) => setAddForm({...addForm, email: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700 transition-all"
                    placeholder="Masukkan email..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Peran Pengguna</label>
                  <select 
                    value={addForm.role}
                    onChange={(e) => setAddForm({...addForm, role: e.target.value as UserRole})}
                    className="w-full px-5 py-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700 transition-all appearance-none"
                  >
                    <option value={UserRole.STUDENT}>Siswa</option>
                    <option value={UserRole.TEACHER}>Guru</option>
                    <option value={UserRole.ADMIN}>Admin</option>
                  </select>
                </div>

                {addForm.role === UserRole.STUDENT && (
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Kelas</label>
                    <select 
                      value={addForm.className}
                      onChange={(e) => setAddForm({...addForm, className: e.target.value})}
                      className="w-full px-5 py-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700 transition-all appearance-none"
                    >
                      <option value="">Pilih Kelas</option>
                      {classes.map(cls => (
                        <option key={cls} value={cls}>Kelas {cls}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="flex-1 px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black hover:bg-slate-200 transition-all active:scale-[0.98]"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-[0.98]"
                  >
                    <Save className="w-5 h-5" />
                    Simpan
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
