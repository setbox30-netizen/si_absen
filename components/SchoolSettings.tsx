
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { SchoolConfig } from '../types';
import { MapPin, Save, RefreshCcw, Info, AlertCircle, Upload, Clock, Globe, Plus, Trash2, Edit2, X, Maximize2 } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Circle, useMapEvents, useMap, Popup, ScaleControl } from 'react-leaflet';
import L from 'leaflet';

// Fix for default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface SchoolSettingsProps {
  config: SchoolConfig;
  onSave: (config: SchoolConfig) => void;
}

// Map component to handle clicks and center updates
const MapEvents = ({ onLocationSelect, center }: { onLocationSelect: (lat: number, lng: number) => void, center: [number, number] }) => {
  const map = useMap();
  
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);

  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

// Draggable Marker Component
const DraggableMarker = ({ position, onMove }: { position: [number, number], onMove: (lat: number, lng: number) => void }) => {
  const markerRef = useRef<L.Marker>(null);
  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null) {
          const { lat, lng } = marker.getLatLng();
          onMove(lat, lng);
        }
      },
    }),
    [onMove],
  );

  return (
    <Marker
      draggable={true}
      eventHandlers={eventHandlers}
      position={position}
      ref={markerRef}
    >
      <Popup minWidth={120}>
        <div className="text-center p-1">
          <p className="font-black text-slate-800 text-xs mb-1">Titik Pusat Absensi</p>
          <p className="text-[10px] text-slate-400 font-bold">Geser untuk memindahkan</p>
        </div>
      </Popup>
    </Marker>
  );
};

// Map Controls Component
const MapControls = ({ center }: { center: [number, number] }) => {
  const map = useMap();
  return (
    <div className="absolute bottom-6 right-6 z-[1000] flex flex-col gap-2">
      <button
        onClick={(e) => {
          e.stopPropagation();
          map.setView(center, 18);
        }}
        className="p-3 bg-white text-blue-600 rounded-2xl shadow-xl border border-slate-100 hover:bg-slate-50 transition-all active:scale-95 group"
        title="Perbesar ke Lokasi"
      >
        <Maximize2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation();
          map.setView(center, 16);
        }}
        className="p-3 bg-white text-blue-600 rounded-2xl shadow-xl border border-slate-100 hover:bg-slate-50 transition-all active:scale-95 group"
        title="Pusatkan Peta"
      >
        <RefreshCcw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
      </button>
    </div>
  );
};

const SchoolSettings: React.FC<SchoolSettingsProps> = ({ config, onSave }) => {
  const [form, setForm] = useState<SchoolConfig>(config);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [editingClass, setEditingClass] = useState<{ index: number, name: string } | null>(null);

  const handleAddClass = () => {
    if (!newClassName.trim()) return;
    const currentClasses = form.classes || [];
    if (currentClasses.includes(newClassName.trim())) {
      alert("Kelas sudah ada!");
      return;
    }
    setForm({ ...form, classes: [...currentClasses, newClassName.trim()] });
    setNewClassName('');
  };

  const handleDeleteClass = (index: number) => {
    const currentClasses = [...(form.classes || [])];
    currentClasses.splice(index, 1);
    setForm({ ...form, classes: currentClasses });
  };

  const handleEditClass = (index: number) => {
    setEditingClass({ index, name: (form.classes || [])[index] });
  };

  const handleSaveEditClass = () => {
    if (!editingClass || !editingClass.name.trim()) return;
    const currentClasses = [...(form.classes || [])];
    currentClasses[editingClass.index] = editingClass.name.trim();
    setForm({ ...form, classes: currentClasses });
    setEditingClass(null);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
      const data = await response.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        setForm({ ...form, centerLat: parseFloat(lat), centerLng: parseFloat(lon) });
      } else {
        alert("Lokasi tidak ditemukan.");
      }
    } catch (error) {
      alert("Gagal mencari lokasi.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      onSave(form);
      setIsSaving(false);
      alert("Konfigurasi sekolah berhasil diperbarui!");
    }, 800);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm({ ...form, logo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setForm({
            ...form,
            centerLat: position.coords.latitude,
            centerLng: position.coords.longitude
          });
        },
        (error) => {
          alert("Gagal mendapatkan lokasi: " + error.message);
        }
      );
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Basic Info & Logo */}
      <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-800">Identitas Sekolah</h3>
            <p className="text-sm text-slate-500">Kelola profil dasar sekolah Anda.</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex-shrink-0 flex flex-col items-center gap-4">
            <div className="w-32 h-32 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden relative group">
              {form.logo ? (
                <img src={form.logo} alt="School Logo" className="w-full h-full object-contain p-2" />
              ) : (
                <div className="text-slate-300 flex flex-col items-center gap-1">
                  <Upload className="w-8 h-8" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Upload Logo</span>
                </div>
              )}
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 bg-blue-600/80 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 font-bold text-xs"
              >
                <Upload className="w-4 h-4" />
                Ganti
              </button>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleLogoUpload} 
              accept="image/*" 
              className="hidden" 
            />
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Logo Sekolah (PNG/JPG)</p>
          </div>

          <div className="flex-1 space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Nama Sekolah</label>
              <input 
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-2xl p-4 font-bold text-slate-800 transition-all"
                placeholder="Contoh: SMA Negeri 1 Prestasi"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Jam Masuk</label>
                <div className="relative">
                  <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="time"
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    className="w-full bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-2xl p-4 pl-11 font-bold text-slate-800 transition-all"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Batas Terlambat</label>
                <div className="relative">
                  <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="time"
                    value={form.lateThreshold}
                    onChange={(e) => setForm({ ...form, lateThreshold: e.target.value })}
                    className="w-full bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-2xl p-4 pl-11 font-bold text-slate-800 transition-all"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Jam Pulang</label>
                <div className="relative">
                  <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="time"
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                    className="w-full bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-2xl p-4 pl-11 font-bold text-slate-800 transition-all"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Geofencing & Map */}
      <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-800">Lokasi & Geofencing</h3>
              <p className="text-sm text-slate-500">Tentukan titik pusat dan radius kehadiran.</p>
            </div>
          </div>
          <button 
            onClick={handleGetCurrentLocation}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold text-xs hover:bg-slate-200 transition-all"
          >
            <RefreshCcw className="w-4 h-4" />
            Lokasi Saya
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Cari Lokasi</label>
              <div className="flex gap-2">
                <input 
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="flex-1 bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-2xl p-4 font-bold text-slate-800 transition-all text-sm"
                  placeholder="Cari alamat atau tempat..."
                />
                <button 
                  onClick={handleSearch}
                  disabled={isSearching}
                  className="px-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all disabled:opacity-50"
                >
                  {isSearching ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Radius (Meter)</label>
              <input 
                type="number"
                value={form.radiusInMeters}
                onChange={(e) => setForm({ ...form, radiusInMeters: parseInt(e.target.value) || 0 })}
                className="w-full bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-2xl p-4 font-bold text-slate-800 transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Latitude</label>
              <input 
                type="number"
                step="any"
                value={form.centerLat}
                onChange={(e) => setForm({ ...form, centerLat: parseFloat(e.target.value) || 0 })}
                className="w-full bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-2xl p-4 font-bold text-slate-800 transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Longitude</label>
              <input 
                type="number"
                step="any"
                value={form.centerLng}
                onChange={(e) => setForm({ ...form, centerLng: parseFloat(e.target.value) || 0 })}
                className="w-full bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-2xl p-4 font-bold text-slate-800 transition-all"
              />
            </div>
            
            <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100">
              <div className="flex gap-3">
                <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-[10px] text-blue-700 font-medium leading-relaxed">
                  Klik pada peta untuk memindahkan titik pusat secara manual. Radius akan digambarkan sebagai lingkaran biru.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 h-[450px] rounded-[2.5rem] overflow-hidden border border-slate-200 shadow-2xl relative z-10 group/map">
            <MapContainer 
              center={[form.centerLat, form.centerLng]} 
              zoom={16} 
              style={{ height: '100%', width: '100%' }}
              scrollWheelZoom={true}
              zoomControl={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              <DraggableMarker 
                position={[form.centerLat, form.centerLng]} 
                onMove={(lat, lng) => setForm({ ...form, centerLat: lat, centerLng: lng })}
              />

              <Circle 
                center={[form.centerLat, form.centerLng]} 
                radius={form.radiusInMeters}
                pathOptions={{ 
                  fillColor: '#3b82f6', 
                  color: '#3b82f6', 
                  fillOpacity: 0.15,
                  weight: 2,
                  dashArray: '10, 10',
                  lineCap: 'round'
                }}
              />

              <ScaleControl position="bottomleft" />
              <MapControls center={[form.centerLat, form.centerLng]} />
              
              <MapEvents 
                center={[form.centerLat, form.centerLng]}
                onLocationSelect={(lat, lng) => setForm({ ...form, centerLat: lat, centerLng: lng })} 
              />
            </MapContainer>

            {/* Map Overlay Info */}
            <div className="absolute top-6 left-6 z-[1000] bg-white/90 backdrop-blur-md px-5 py-3 rounded-2xl border border-white shadow-xl pointer-events-none">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Radius Kehadiran</p>
                  <p className="text-lg font-black text-slate-800 leading-none">{form.radiusInMeters} <span className="text-xs text-slate-400">Meter</span></p>
                </div>
              </div>
            </div>

            {/* Interaction Hint */}
            <div className="absolute top-6 right-6 z-[1000] opacity-0 group-hover/map:opacity-100 transition-opacity duration-500 pointer-events-none">
              <div className="bg-slate-900/80 backdrop-blur-sm px-4 py-2 rounded-xl text-white text-[10px] font-bold uppercase tracking-widest">
                Klik atau Geser Marker
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10">
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="w-full flex items-center justify-center gap-3 py-5 bg-blue-600 text-white rounded-[2rem] font-black shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all disabled:opacity-50 active:scale-[0.98]"
          >
            {isSaving ? (
              <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-6 h-6" />
            )}
            Simpan Seluruh Perubahan
          </button>
        </div>
      </div>

      {/* Class Management */}
      <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-violet-50 text-violet-600 rounded-2xl flex items-center justify-center">
            <Plus className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-800">Manajemen Kelas</h3>
            <p className="text-sm text-slate-500">Tambah, edit, atau hapus daftar kelas sekolah.</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex gap-2">
            <input 
              type="text"
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddClass()}
              className="flex-1 bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-2xl p-4 font-bold text-slate-800 transition-all"
              placeholder="Masukkan nama kelas baru (misal: X-C)..."
            />
            <button 
              onClick={handleAddClass}
              className="px-6 bg-blue-600 text-white rounded-2xl font-black shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-[0.98]"
            >
              Tambah
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {(form.classes || []).map((cls, idx) => (
              <div key={idx} className="group relative bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-center font-black text-slate-700 hover:bg-white hover:shadow-md transition-all">
                {editingClass?.index === idx ? (
                  <div className="flex items-center gap-1">
                    <input 
                      autoFocus
                      type="text"
                      value={editingClass.name}
                      onChange={(e) => setEditingClass({ ...editingClass, name: e.target.value })}
                      onKeyPress={(e) => e.key === 'Enter' && handleSaveEditClass()}
                      className="w-20 bg-white border border-blue-200 rounded-lg px-2 py-1 text-xs focus:outline-none"
                    />
                    <button onClick={handleSaveEditClass} className="text-emerald-500"><Save className="w-4 h-4" /></button>
                    <button onClick={() => setEditingClass(null)} className="text-rose-500"><X className="w-4 h-4" /></button>
                  </div>
                ) : (
                  <>
                    {cls}
                    <div className="absolute inset-0 bg-white/90 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 rounded-2xl">
                      <button 
                        onClick={() => handleEditClass(idx)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteClass(idx)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-rose-50 rounded-[2rem] p-6 border border-rose-100 flex gap-4">
        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
          <AlertCircle className="w-5 h-5 text-rose-600" />
        </div>
        <div>
          <h4 className="font-bold text-rose-900 text-sm mb-1">Peringatan Keamanan</h4>
          <p className="text-xs text-rose-700 leading-relaxed font-medium">
            Perubahan pada radius atau koordinat pusat akan langsung berdampak pada validasi presensi seluruh siswa dan guru. Pastikan koordinat sudah akurat sebelum menyimpan.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SchoolSettings;
