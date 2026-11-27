import React, { useState, useEffect, useMemo } from 'react';
import { Crown, Search, Filter, Trash2, Edit3, CheckCircle2, AlertCircle, X, BookOpen } from 'lucide-react';

export default function AdminCoreTeam() {
  const [selectedGen, setSelectedGen] = useState('4'); // Mặc định Gen 4
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State tìm kiếm và lọc
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBan, setSelectedBan] = useState('');
  const [selectedChucVu, setSelectedChucVu] = useState('');

  // State Toast Notification
  const [notification, setNotification] = useState(null);

  const currentHost = window.location.hostname;
  const API_URL = (currentHost === 'localhost' || currentHost === '127.0.0.1')
    ? 'http://localhost:5000'
    : 'https://ubc-backend-4gtj.onrender.com';

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Gọi API lấy dữ liệu thành viên theo Gen
  const fetchMembersByGen = async (genNum) => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/gens/${genNum}`);
      const data = await res.json();
      setMembers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Lỗi tải dữ liệu Ban Cán Sự:', err);
      showNotification('Không thể tải dữ liệu Ban Cán Sự!', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembersByGen(selectedGen);
  }, [selectedGen]);

  // Bộ lọc chỉ lấy các thành viên thuộc Ban Cán Sự (Cốt cán / Trưởng phó ban / Chủ nhiệm)
  const isBCNMember = (member) => {
    if (!member) return false;
    const role = (member.chucVu || member['Chức vụ'] || '').toLowerCase();
    const bcnKeywords = ['trưởng', 'phó', 'chủ nhiệm', 'cốt cán', 'thủ lĩnh', 'cán sự', 'quản lý', 'leader'];
    return bcnKeywords.some(keyword => role.includes(keyword));
  };

  const coreTeamList = useMemo(() => {
    return members.filter(m => isBCNMember(m));
  }, [members]);

  // Trích xuất các option lọc Ban & Chức vụ trong nhóm cốt cán
  const filterOptions = useMemo(() => {
    const bans = new Set();
    const chucVus = new Set();

    if (Array.isArray(coreTeamList)) {
      coreTeamList.forEach(m => {
        if (!m) return;
        const banVal = m.ban || m.Ban;
        const chucVuVal = m.chucVu || m['Chức vụ'];
        if (banVal) bans.add(String(banVal).trim());
        if (chucVuVal) chucVus.add(String(chucVuVal).trim());
      });
    }

    return {
      bans: Array.from(bans).sort(),
      chucVus: Array.from(chucVus).sort(),
    };
  }, [coreTeamList]);

  // Lọc theo từ khóa tìm kiếm và bộ lọc nâng cao
  const filteredCoreTeam = useMemo(() => {
    if (!Array.isArray(coreTeamList)) return [];

    return coreTeamList.filter(m => {
      if (!m) return false;
      const name = (m.hoVaTen || m['Họ và tên'] || '').toLowerCase();
      const phone = String(m.soDienThoai || m['Số điện thoại'] || '').toLowerCase();
      const msv = String(m.msv || m['Mã sinh viên'] || '').toLowerCase();
      const term = searchTerm.trim().toLowerCase();

      const matchSearch = term === '' || name.includes(term) || phone.includes(term) || msv.includes(term);
      const matchBan = selectedBan === '' || (m.ban || m.Ban) === selectedBan;
      const matchChucVu = selectedChucVu === '' || (m.chucVu || m['Chức vụ']) === selectedChucVu;

      return matchSearch && matchBan && matchChucVu;
    });
  }, [coreTeamList, searchTerm, selectedBan, selectedChucVu]);

  // Xóa thành viên
  const handleDeleteMember = async (memberId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa thành viên cốt cán này không?')) return;
    
    try {
      const res = await fetch(`${API_URL}/api/gens/${selectedGen}/${memberId}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Không thể xóa thành viên');

      showNotification('Đã xóa thành công!', 'success');
      fetchMembersByGen(selectedGen);
    } catch (err) {
      showNotification(err.message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 font-sans relative text-sm">
      
      {/* TOAST NOTIFICATION */}
      {notification && (
        <div className="fixed top-24 right-6 z-50 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl border text-xs font-bold ${
            notification.type === 'success' 
              ? 'bg-emerald-900 text-white border-emerald-700' 
              : 'bg-rose-900 text-white border-rose-700'
          }`}>
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            )}
            <span>{notification.message}</span>
            <button 
              onClick={() => setNotification(null)}
              className="ml-2 p-1 rounded-lg hover:bg-white/10 transition text-white/70 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* HEADER & CHỌN GEN */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/10 text-amber-700 text-xs font-bold uppercase tracking-wider mb-2">
              <Crown className="w-4 h-4 text-amber-600" /> Quản Trị Cấp Cao
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 uppercase tracking-tight">
              Quản Lý Ban Cán Sự & Thủ Lĩnh
            </h1>
          </div>

          <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 gap-1">
            {['2', '3', '4'].map((gen) => (
              <button
                key={gen}
                onClick={() => { setSelectedGen(gen); setSearchTerm(''); setSelectedBan(''); setSelectedChucVu(''); }}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  selectedGen === gen 
                    ? 'bg-[#800020] text-white shadow-md' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                Gen {gen}
              </button>
            ))}
          </div>
        </div>

        {/* KHU VỰC TÌM KIẾM & BỘ LỌC */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#800020]" /> Bộ Lọc Ban Cán Sự Gen {selectedGen} (Tổng số: {filteredCoreTeam.length} người)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative md:col-span-1">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Tìm theo tên, SĐT hoặc MSV..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#800020]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 md:col-span-2">
              <select
                value={selectedChucVu}
                onChange={(e) => setSelectedChucVu(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-700 focus:ring-2 focus:ring-[#800020] cursor-pointer"
              >
                <option value="">Tất cả Chức vụ</option>
                {filterOptions.chucVus.map((cv, idx) => (
                  <option key={`cv-${idx}`} value={cv}>{cv}</option>
                ))}
              </select>

              <select
                value={selectedBan}
                onChange={(e) => setSelectedBan(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-700 focus:ring-2 focus:ring-[#800020] cursor-pointer"
              >
                <option value="">Tất cả Ban</option>
                {filterOptions.bans.map((ban, idx) => (
                  <option key={`ban-${idx}`} value={ban}>Ban {ban}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* DANH SÁCH BAN CÁN SỰ */}
        {loading ? (
          <div className="text-center py-20 text-slate-400 text-xs font-medium">Đang tải danh sách ban cán sự Gen {selectedGen}...</div>
        ) : filteredCoreTeam.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCoreTeam.map((member, idx) => {
              const name = member.hoVaTen || member['Họ và tên'] || 'Chưa cập nhật';
              const role = member.chucVu || member['Chức vụ'] || 'Thành viên cốt cán';
              const department = member.ban || member.Ban || '---';
              const classNameVal = member.lop || member['Lớp'] || '---';
              const phone = member.soDienThoai || member['Số điện thoại'] || '---';
              const msv = member.msv || member['Mã sinh viên'] || '---';
              const avatar = member.anhThe || member.anh || '';

              return (
                <div key={member._id || idx} className="bg-white p-6 rounded-3xl border border-amber-200 shadow-sm flex flex-col justify-between space-y-4 group hover:shadow-md transition relative overflow-hidden bg-amber-50/10">
                  <div className="absolute top-0 right-0 bg-amber-500 text-white px-3 py-1 rounded-bl-2xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-sm">
                    <Crown className="w-3 h-3" /> Cán Sự
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      {avatar ? (
                        <img 
                          src={avatar} 
                          alt={name} 
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = 'none';
                          }}
                          className="w-14 h-14 rounded-2xl object-cover border border-amber-200 shrink-0" 
                        />
                      ) : null}

                      {(!avatar || avatar === '') && (
                        <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 font-black text-xl flex items-center justify-center border border-amber-200 shrink-0">
                          {name.charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div className="flex-1 min-w-0 pr-6">
                        <h3 className="text-base font-bold text-slate-900 truncate">{name}</h3>
                        <p className="text-xs font-extrabold text-amber-800 mt-0.5">{role}</p>
                        <span className="inline-block mt-1 text-[10px] font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded border border-amber-200 uppercase">
                          Ban {department}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3 font-medium">
                      <p className="flex items-center gap-2">🆔 MSV: <span className="font-mono font-bold text-slate-800">{msv}</span></p>
                      <p className="flex items-center gap-2"><BookOpen className="w-3.5 h-3.5 text-slate-400" /> Lớp: <span className="font-bold text-slate-800">{classNameVal}</span></p>
                      <p className="flex items-center gap-2">📞 SĐT: <span className="font-mono font-bold text-slate-800">{phone}</span></p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button 
                      onClick={() => showNotification('Tính năng chỉnh sửa đang phát triển!', 'success')}
                      className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl transition border border-slate-200 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-slate-500" /> Sửa
                    </button>
                    <button 
                      onClick={() => handleDeleteMember(member._id)}
                      className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl transition border border-rose-200 cursor-pointer flex items-center justify-center"
                      title="Xóa thành viên"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white p-16 rounded-3xl border border-slate-200 text-center text-slate-400 text-xs font-medium">
            Không tìm thấy ban cán sự nào trong Gen {selectedGen}.
          </div>
        )}

      </div>
    </div>
  );
}