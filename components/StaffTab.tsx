
import React, { useState, useMemo, useEffect } from 'react';
import { Booking, BookingStatus, AppConfig, ServiceType, Holiday } from '../types';
import { UserCog, Lock, Search, Settings, Check, CheckCircle2, XCircle, Mail, MapPin, Users, Edit, X, Save, Calendar, Building2, Link, List, Plus, ChevronLeft, ChevronRight, Umbrella, Trash2, CalendarOff, Send, ExternalLink, FileSpreadsheet, Home, Phone, Filter, Clock, Hospital, Truck, UserCheck } from 'lucide-react';

// Synchronized Thai Geography Data for consistency between tabs
const THAI_GEO_DATA: Record<string, Record<string, string[]>> = {
  "จันทบุรี": {
    "เมืองจันทบุรี": ["ตลาด", "วัดใหม่", "คลองนารายณ์", "จันทนิมิต", "ท่าช้าง", "บางกะจะ", "พลอยแหวน", "พลับพลา", "สองพี่น้อง", "หนองบัว", "เกาะขวาง"],
    "ขลุง": ["ขลุง", "บ่อ", "เกวียนหัก", "ตะปอน", "บางชัน", "วันยาว", "ซึ้ง", "มาบไพ", "วังสรรพรส", "ตรอกนอง", "ตกพรม"],
    "ท่าใหม่": ["ท่าใหม่", "ยายร้า", "สีพยา", "บ่อพุ", "พลอยแหวน", "เขาวัว", "เขาบายศรี", "สองพี่น้อง", "ตะกาดเง้า", "คลองขุด", "ทุ่งเบญจา", "เขาแก้ว", "ดอนโรง", "รำพัน"],
    "โป่งน้ำร้อน": ["ทับไทร", "โป่งน้ำร้อน", "จันทเขลม", "คลองใหญ่", "หนองตาคง"],
    "มะขาม": ["มะขาม", "ท่าหลวง", "ปัถวี", "วังแซ้ม", "ฉมัน", "อ่างคีรี"],
    "แหลมสิงห์": ["ปากน้ำแหลมสิงห์", "นิคมพัฒนา", "หนองชิ่ม", "พลิ้ว", "คลองน้ำเค็ม", "บางสระเก้า", "บางกะไชย"],
    "สอยดาว": ["ปะตง", "ทับช้าง", "ทรายขาว", "สะตอน", "ทุ่งขนาน"],
    "แก่งหางแมว": ["แก่งหางแมว", "ขุนซ่อง", "สามพี่น้อง", "พวา", "เขาวงกต"],
    "นายายอาม": ["นายายอาม", "วังโตนด", "กระแจะ", "สนามไชย", "ช้างข้าม", "วังใหม่"],
    "เขาคิชฌกูฏ": ["ชากไทย", "พลวง", "ตะเคียนทอง", "คลองพลู", "จันทเขลม"]
  },
  "ระยอง": {
    "เมืองระยอง": ["ปากน้ำ", "ท่าประดู่", "เชิงเนิน", "เนินพระ", "มาบตาพุด", "ห้วยโป่ง", "ทับมา", "น้ำคอก", "นาตาขวัญ", "บ้านแลง", "ตะพง", "เพ", "สำนักทอง", "กะเฉด"],
    "แกลง": ["ทางเกวียน", "วังหว้า", "ชากโดน", "ลงเนิน", "คลองปูน", "พังราด", "ปากน้ำพังราด", "ห้วยยาง", "สองสลึง", "ชากพง", "กระแสบน", "บ้านนา", "ทุ่งควายกิน", "กองดิน", "คลองเจ๊ก"],
    "บ้านค่าย": ["บ้านค่าย", "หนองละลอก", "หนองตะพาน", "ตาขัน", "บางบุตร", "หนองบัว", "ชากบก"]
  },
  "ตราด": {
    "เมืองตราด": ["บางพระ", "วังกระแจะ", "หนองเสม็ด", "หนองโสน", "หนองคันทรง", "ห้วยแร้ง", "อ่าวใหญ่", "เนินทราย", "ท่าพริก", "ตะกาง", "ท่ากุ่ม", "ห้วยน้ำขาว"],
    "เขาสมิง": ["เขาสมิง", "แสนตุ้ง", "วังตะเคียน", "ท่าโสม", "สะตอ", "ประณีต", "เทพนิมิต", "ทุ่งนนทรี"]
  }
};

interface Props {
  bookings: Booking[];
  holidays: Holiday[];
  onUpdateStatus: (id: string, status: BookingStatus) => void;
  onUpdateBooking: (updated: Booking) => void;
  onAddBooking: (newBooking: Omit<Booking, 'id' | 'status' | 'createdAt'>) => void;
  onAddHoliday: (holiday: Holiday) => void;
  onRemoveHoliday: (date: string) => void;
  config: AppConfig;
  setConfig: (config: AppConfig) => void;
}

const StaffTab: React.FC<Props> = ({ bookings, holidays, onUpdateStatus, onUpdateBooking, onAddBooking, onAddHoliday, onRemoveHoliday, config, setConfig }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [activeFilter, setActiveFilter] = useState<'all' | BookingStatus>('all');
  const [search, setSearch] = useState('');
  const [isEditingConfig, setIsEditingConfig] = useState(false);
  
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [dayActionDate, setDayActionDate] = useState<string | null>(null);
  const [addingBookingMode, setAddingBookingMode] = useState(false);
  const [addingHolidayMode, setAddingHolidayMode] = useState(false);

  const [manualAddr, setManualAddr] = useState({
    houseNo: '', province: 'จันทบุรี', district: '', subDistrict: '', postalCode: ''
  });

  const [currentDate, setCurrentDate] = useState(new Date(2026, 2, 1));

  const provinces = useMemo(() => Object.keys(THAI_GEO_DATA), []);
  const districts = useMemo(() => manualAddr.province ? Object.keys(THAI_GEO_DATA[manualAddr.province] || {}) : [], [manualAddr.province]);
  const subs = useMemo(() => (manualAddr.province && manualAddr.district) ? THAI_GEO_DATA[manualAddr.province][manualAddr.district] || [] : [], [manualAddr.province, manualAddr.district]);

  // Handle pre-filling address fields when editing
  useEffect(() => {
    if (editingBooking) {
      setManualAddr({
        houseNo: editingBooking.houseNo || '',
        province: editingBooking.province || 'จันทบุรี',
        district: editingBooking.district || '',
        subDistrict: editingBooking.subDistrict || '',
        postalCode: editingBooking.postalCode || ''
      });
    }
  }, [editingBooking]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'occppk') setIsLoggedIn(true);
    else alert('รหัสผ่านไม่ถูกต้อง');
  };

  const statusCounts = useMemo(() => {
    return {
      all: bookings.length,
      [BookingStatus.PENDING]: bookings.filter(b => b.status === BookingStatus.PENDING).length,
      [BookingStatus.CONFIRMED]: bookings.filter(b => b.status === BookingStatus.CONFIRMED).length,
      [BookingStatus.COMPLETED]: bookings.filter(b => b.status === BookingStatus.COMPLETED).length,
      [BookingStatus.CANCELLED]: bookings.filter(b => b.status === BookingStatus.CANCELLED).length,
    };
  }, [bookings]);

  const filteredBookings = bookings.filter(b => {
    const matchesFilter = activeFilter === 'all' ? true : b.status === activeFilter;
    const matchesSearch = (b.companyName || '').toLowerCase().includes(search.toLowerCase()) || (b.phone || '').includes(search) || (b.id || '').toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const exportToCSV = () => {
    const headers = ["ID", "บริษัท", "ผู้ติดต่อ", "เบอร์โทร", "อีเมล", "พนักงาน", "ประเภท", "วันที่", "สถานะ", "ที่อยู่"];
    const rows = filteredBookings.map(b => [
      b.id, b.companyName, b.contactName, b.phone, b.email, b.employeeCount, b.serviceType, b.bookingDate, b.status, b.address?.replace(/,/g, ' ') || ''
    ]);
    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bookings_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleAddBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const fullAddress = `${manualAddr.houseNo} ต.${manualAddr.subDistrict} อ.${manualAddr.district} จ.${manualAddr.province} ${manualAddr.postalCode}`;
    const newBooking = {
      companyName: formData.get('companyName') as string,
      contactName: formData.get('contactName') as string,
      phone: formData.get('phone') as string,
      email: formData.get('email') as string,
      employeeCount: parseInt(formData.get('employeeCount') as string) || 0,
      serviceType: formData.get('serviceType') as ServiceType,
      bookingDate: formData.get('bookingDate') as string,
      address: fullAddress,
      houseNo: manualAddr.houseNo,
      subDistrict: manualAddr.subDistrict,
      district: manualAddr.district,
      province: manualAddr.province,
      postalCode: manualAddr.postalCode,
      note: formData.get('note') as string || '',
      partnerId: formData.get('partnerId') as string || undefined,
    };
    onAddBooking(newBooking);
    resetModals();
  };

  const handleEditBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking) return;
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const fullAddress = `${manualAddr.houseNo} ต.${manualAddr.subDistrict} อ.${manualAddr.district} จ.${manualAddr.province} ${manualAddr.postalCode}`;
    
    const updated: Booking = {
      ...editingBooking,
      companyName: formData.get('companyName') as string,
      contactName: formData.get('contactName') as string,
      phone: formData.get('phone') as string,
      email: formData.get('email') as string,
      employeeCount: parseInt(formData.get('employeeCount') as string) || 0,
      serviceType: formData.get('serviceType') as ServiceType,
      bookingDate: formData.get('bookingDate') as string,
      address: fullAddress,
      houseNo: manualAddr.houseNo,
      subDistrict: manualAddr.subDistrict,
      district: manualAddr.district,
      province: manualAddr.province,
      postalCode: manualAddr.postalCode,
      note: formData.get('note') as string || '',
      partnerId: formData.get('partnerId') as string || undefined,
    };
    onUpdateBooking(updated);
    setEditingBooking(null);
  };

  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    if (dayActionDate) {
      onAddHoliday({
        date: dayActionDate,
        name: formData.get('holidayName') as string || 'วันหยุด'
      });
      resetModals();
    }
  };

  const resetModals = () => {
    setDayActionDate(null);
    setAddingBookingMode(false);
    setAddingHolidayMode(false);
    setEditingBooking(null);
    setManualAddr({houseNo: '', province: 'จันทบุรี', district: '', subDistrict: '', postalCode: ''});
  };

  const changeMonth = (offset: number) => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1);
    if (newDate >= new Date(2026, 2, 1) && newDate <= new Date(2026, 8, 1)) setCurrentDate(newDate);
  };

  const getServiceTypeStyles = (type: ServiceType) => {
    switch (type) {
      case ServiceType.HOSPITAL:
        return {
          bg: 'bg-emerald-50/50',
          border: 'border-emerald-200',
          badge: 'bg-emerald-600 text-white',
          label: '🏥 ตรวจที่รพ.',
          icon: Hospital
        };
      case ServiceType.ONSITE:
        return {
          bg: 'bg-indigo-50/50',
          border: 'border-indigo-200',
          badge: 'bg-indigo-600 text-white',
          label: '🚐 ออกตรวจถึงที่',
          icon: Truck
        };
      case ServiceType.PARTNER:
        return {
          bg: 'bg-violet-50/50',
          border: 'border-violet-200',
          badge: 'bg-violet-600 text-white',
          label: '👥 ตรวจร่วม',
          icon: UserCheck
        };
      default:
        return {
          bg: 'bg-white',
          border: 'border-slate-100',
          badge: 'bg-slate-100 text-slate-600',
          label: 'ไม่ระบุ',
          icon: Building2
        };
    }
  };

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();
  const monthsTh = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];

  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto py-20 animate-in zoom-in duration-300">
        <div className="bg-white p-8 rounded-3xl shadow-xl border text-center">
          <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-6"><Lock size={32} /></div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">พื้นที่สำหรับเจ้าหน้าที่</h2>
          <p className="text-slate-500 mb-8 text-sm">กรุณากรอกรหัสผ่านเพื่อเข้าใช้งาน</p>
          <form onSubmit={handleLogin} className="space-y-4">
            <input type="password" className="w-full px-4 py-4 rounded-2xl bg-slate-50 border focus:ring-2 focus:ring-emerald-500 outline-none text-center text-xl tracking-[0.5em]" placeholder="••••••" value={password} onChange={e => setPassword(e.target.value)} autoFocus />
            <button className="w-full bg-emerald-600 text-white font-bold py-4 rounded-2xl hover:bg-emerald-700 transition-all shadow-lg">เข้าสู่ระบบ</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative">
      {/* Day Action Menu Modal */}
      {dayActionDate && !addingBookingMode && !addingHolidayMode && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
           <div className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl p-6 text-center animate-in zoom-in-95">
              <h3 className="text-xl font-bold text-slate-800 mb-6">จัดการวันที่ {dayActionDate}</h3>
              <div className="flex flex-col gap-3">
                 <button onClick={() => setAddingBookingMode(true)} className="w-full py-4 bg-emerald-600 text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg"><Plus size={20} /> เพิ่มการจองใหม่</button>
                 {holidays.some(h => h.date === dayActionDate) ? (
                   <button onClick={() => { onRemoveHoliday(dayActionDate!); resetModals(); }} className="w-full py-4 bg-rose-50 text-rose-600 font-bold rounded-2xl border border-rose-100 flex items-center justify-center gap-2"><Trash2 size={20} /> ลบวันหยุด</button>
                 ) : (
                   <button onClick={() => setAddingHolidayMode(true)} className="w-full py-4 bg-indigo-50 text-indigo-600 font-bold rounded-2xl border border-indigo-100 flex items-center justify-center gap-2 flex-row"><Umbrella size={20} className="shrink-0 mr-2" /> กำหนดวันหยุด</button>
                 )}
                 <button onClick={resetModals} className="text-slate-400 font-bold py-2 mt-2">ยกเลิก</button>
              </div>
           </div>
        </div>
      )}

      {/* Add Holiday Modal */}
      {addingHolidayMode && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
           <div className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl p-8 animate-in zoom-in-95">
              <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2"><Umbrella className="text-indigo-600" /> ชื่อวันหยุด</h3>
              <form onSubmit={handleAddHoliday} className="space-y-4">
                 <input required name="holidayName" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="เช่น วันแรงงาน, วันหยุดพิเศษ..." autoFocus />
                 <div className="flex gap-2">
                    <button type="button" onClick={() => setAddingHolidayMode(false)} className="flex-1 py-3 bg-slate-50 text-slate-500 font-bold rounded-xl">ย้อนกลับ</button>
                    <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg">ตกลง</button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {/* Edit Booking Modal */}
      {editingBooking && (
        <div className="fixed inset-0 z-[140] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-6 border-b flex justify-between items-center bg-indigo-600 text-white">
              <div className="flex items-center gap-3"><Edit size={24} /><h3 className="font-bold">แก้ไขข้อมูลการจอง ({editingBooking.id})</h3></div>
              <button onClick={() => setEditingBooking(null)} className="p-2 hover:bg-indigo-700 rounded-full"><X size={20} /></button>
            </div>
            <form onSubmit={handleEditBooking} className="p-8 space-y-4 overflow-y-auto max-h-[80vh]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">ชื่อสถานประกอบการ *</label>
                  <input required name="companyName" defaultValue={editingBooking.companyName} className="w-full px-4 py-3 rounded-xl border mt-1 outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">ผู้ติดต่อ *</label>
                  <input required name="contactName" defaultValue={editingBooking.contactName} className="w-full px-4 py-3 rounded-xl border mt-1 outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">เบอร์โทร *</label>
                  <input required name="phone" defaultValue={editingBooking.phone} className="w-full px-4 py-3 rounded-xl border mt-1 outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                
                {/* Editable Address Group */}
                <div className="md:col-span-2 bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-3">
                   <h4 className="text-xs font-bold text-slate-500 flex items-center gap-2 mb-2"><Home size={14}/> ข้อมูลที่อยู่ (แก้ไขได้)</h4>
                   <input 
                    required 
                    value={manualAddr.houseNo} 
                    onChange={e => setManualAddr({...manualAddr, houseNo: e.target.value})} 
                    className="w-full px-4 py-2.5 rounded-xl border" 
                    placeholder="บ้านเลขที่/อาคาร/ถนน" 
                   />
                   <div className="grid grid-cols-2 gap-3">
                      <select 
                        required 
                        value={manualAddr.province} 
                        onChange={e => setManualAddr({...manualAddr, province: e.target.value, district: '', subDistrict: ''})} 
                        className="px-4 py-2.5 rounded-xl border bg-white"
                      >
                         <option value="">-- จังหวัด --</option>
                         {provinces.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                      <select 
                        required 
                        value={manualAddr.district} 
                        onChange={e => setManualAddr({...manualAddr, district: e.target.value, subDistrict: ''})} 
                        className="px-4 py-2.5 rounded-xl border bg-white"
                      >
                         <option value="">-- อำเภอ --</option>
                         {districts.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                   </div>
                   <div className="grid grid-cols-2 gap-3">
                      <select 
                        required 
                        value={manualAddr.subDistrict} 
                        onChange={e => setManualAddr({...manualAddr, subDistrict: e.target.value})} 
                        className="px-4 py-2.5 rounded-xl border bg-white"
                      >
                         <option value="">-- ตำบล --</option>
                         {subs.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <input 
                        required 
                        value={manualAddr.postalCode} 
                        onChange={e => setManualAddr({...manualAddr, postalCode: e.target.value})} 
                        className="px-4 py-2.5 rounded-xl border" 
                        placeholder="รหัสไปรษณีย์" 
                      />
                   </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">จำนวน (คน) *</label>
                  <input required name="employeeCount" type="number" defaultValue={editingBooking.employeeCount} className="w-full px-4 py-3 rounded-xl border mt-1 outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">วันที่จอง *</label>
                  <input required name="bookingDate" type="date" defaultValue={editingBooking.bookingDate} className="w-full px-4 py-3 rounded-xl border mt-1 outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>

                <div className="md:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">ประเภทบริการ *</label>
                  <select name="serviceType" defaultValue={editingBooking.serviceType} className="w-full px-4 py-3 rounded-xl border mt-1 outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
                    <option value={ServiceType.HOSPITAL}>🏥 ตรวจที่รพ.</option>
                    <option value={ServiceType.ONSITE}>🚐 ออกตรวจถึงที่</option>
                    <option value={ServiceType.PARTNER}>👥 ตรวจร่วม</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">ตรวจร่วมกับ (เลือกจากบริษัทอื่นในวันเดียวกัน)</label>
                  <select name="partnerId" defaultValue={editingBooking.partnerId || ''} className="w-full px-4 py-3 rounded-xl border mt-1 outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
                    <option value="">-- ไม่ระบุ --</option>
                    {bookings
                      .filter(b => b.bookingDate === editingBooking.bookingDate && b.id !== editingBooking.id && b.status !== BookingStatus.CANCELLED)
                      .map(b => (
                        <option key={b.id} value={b.id}>{b.companyName} ({b.employeeCount} คน)</option>
                      ))
                    }
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">หมายเหตุ</label>
                  <textarea name="note" defaultValue={editingBooking.note} className="w-full px-4 py-3 rounded-xl border mt-1 outline-none focus:ring-2 focus:ring-indigo-500" rows={2} />
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setEditingBooking(null)} className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl">ยกเลิก</button>
                <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg">บันทึกการแก้ไข</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Booking Modal (Manual) */}
      {addingBookingMode && dayActionDate && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-6 border-b flex justify-between items-center bg-emerald-600 text-white">
              <div className="flex items-center gap-3"><Plus size={24} /><h3 className="font-bold">เพิ่มการจองด้วยตนเอง ({dayActionDate})</h3></div>
              <button onClick={resetModals} className="p-2 hover:bg-emerald-700 rounded-full"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddBooking} className="p-8 space-y-4 overflow-y-auto max-h-[80vh]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">ชื่อสถานประกอบการ *</label>
                  <input required name="companyName" className="w-full px-4 py-3 rounded-xl border mt-1 outline-none focus:ring-2 focus:ring-emerald-500" placeholder="บริษัท..." />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">ผู้ติดต่อ *</label>
                  <input required name="contactName" className="w-full px-4 py-3 rounded-xl border mt-1 outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">เบอร์โทร *</label>
                  <input required name="phone" className="w-full px-4 py-3 rounded-xl border mt-1 outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <div className="md:col-span-2 bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-3">
                   <h4 className="text-xs font-bold text-slate-500 flex items-center gap-2 mb-2"><Home size={14}/> ข้อมูลที่อยู่สำนักงาน</h4>
                   <input required value={manualAddr.houseNo} onChange={e => setManualAddr({...manualAddr, houseNo: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border" placeholder="บ้านเลขที่/อาคาร/ถนน" />
                   <div className="grid grid-cols-2 gap-3">
                      <select required value={manualAddr.province} onChange={e => setManualAddr({...manualAddr, province: e.target.value, district: '', subDistrict: ''})} className="px-4 py-2.5 rounded-xl border bg-white">
                         <option value="">-- จังหวัด --</option>
                         {provinces.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                      <select required value={manualAddr.district} onChange={e => setManualAddr({...manualAddr, district: e.target.value, subDistrict: ''})} className="px-4 py-2.5 rounded-xl border bg-white">
                         <option value="">-- อำเภอ --</option>
                         {districts.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                   </div>
                   <div className="grid grid-cols-2 gap-3">
                      <select required value={manualAddr.subDistrict} onChange={e => setManualAddr({...manualAddr, subDistrict: e.target.value})} className="px-4 py-2.5 rounded-xl border bg-white">
                         <option value="">-- ตำบล --</option>
                         {subs.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <input required value={manualAddr.postalCode} onChange={e => setManualAddr({...manualAddr, postalCode: e.target.value})} className="px-4 py-2.5 rounded-xl border" placeholder="รหัสไปรษณีย์" />
                   </div>
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">จำนวน (คน) *</label>
                  <input required name="employeeCount" type="number" className="w-full px-4 py-3 rounded-xl border mt-1 outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">ประเภทบริการ *</label>
                  <select name="serviceType" className="w-full px-4 py-3 rounded-xl border mt-1 outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                    <option value={ServiceType.HOSPITAL}>🏥 ตรวจที่รพ.</option>
                    <option value={ServiceType.ONSITE}>🚐 ออกตรวจถึงที่</option>
                    <option value={ServiceType.PARTNER}>👥 ตรวจร่วม</option>
                  </select>
                </div>
                <input type="hidden" name="bookingDate" value={dayActionDate} />
                
                <div className="md:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">ตรวจร่วมกับ (เลือกจากบริษัทอื่นในวันเดียวกัน)</label>
                  <select name="partnerId" className="w-full px-4 py-3 rounded-xl border mt-1 outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                    <option value="">-- ไม่ระบุ --</option>
                    {bookings
                      .filter(b => b.bookingDate === dayActionDate && b.status !== BookingStatus.CANCELLED)
                      .map(b => (
                        <option key={b.id} value={b.id}>{b.companyName} ({b.employeeCount} คน)</option>
                      ))
                    }
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">หมายเหตุ</label>
                  <textarea name="note" className="w-full px-4 py-3 rounded-xl border mt-1 outline-none focus:ring-2 focus:ring-emerald-500" rows={2} />
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={resetModals} className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl">ยกเลิก</button>
                <button type="submit" className="flex-1 py-3 bg-emerald-600 text-white font-bold rounded-xl shadow-lg">ยืนยันการจอง</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2"><UserCog className="text-emerald-600" /> การจัดการหลังบ้าน</h2>
        <div className="flex items-center gap-3">
          <button onClick={exportToCSV} className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-bold border border-emerald-100"><FileSpreadsheet size={18} /> ส่งออกข้อมูล</button>
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button onClick={() => setViewMode('list')} className={`px-4 py-2 rounded-lg text-sm font-bold ${viewMode === 'list' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}><List size={18} /></button>
            <button onClick={() => setViewMode('calendar')} className={`px-4 py-2 rounded-lg text-sm font-bold ${viewMode === 'calendar' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}><Calendar size={18} /></button>
          </div>
          <button onClick={() => setIsEditingConfig(!isEditingConfig)} className="p-2 bg-slate-100 text-slate-600 rounded-xl"><Settings size={20} /></button>
        </div>
      </div>

      {isEditingConfig && (
        <div className="bg-white p-6 rounded-3xl shadow-sm border-2 border-slate-100 grid grid-cols-2 gap-4 animate-in slide-in-from-top-2">
            <div><label className="text-[10px] font-bold text-slate-400 uppercase">ชื่อโรงพยาบาล</label><input className="w-full px-3 py-2 rounded-lg border mt-1 outline-none" value={config.hospitalName} onChange={e => setConfig({...config, hospitalName: e.target.value})} /></div>
            <div><label className="text-[10px] font-bold text-slate-400 uppercase">เป้าหมาย (คน)</label><input type="number" className="w-full px-3 py-2 rounded-lg border mt-1 outline-none" value={config.targetGoal} onChange={e => setConfig({...config, targetGoal: parseInt(e.target.value) || 0})} /></div>
        </div>
      )}

      {viewMode === 'list' ? (
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-3xl border shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-1 relative w-full"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 border-none outline-none focus:ring-2 focus:ring-emerald-500 transition-all" placeholder="ค้นหา รหัสการจอง หรือ ชื่อบริษัท..." value={search} onChange={e => setSearch(e.target.value)} /></div>
              <div className="hidden md:flex items-center gap-2 text-xs font-bold text-slate-400 bg-slate-50 px-4 py-3 rounded-2xl border border-slate-100">
                <Filter size={14} /> ตัวกรองสถานะ
              </div>
            </div>

            {/* Status Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
              {[
                { id: 'all', label: 'ทั้งหมด', count: statusCounts.all, color: 'slate' },
                { id: BookingStatus.PENDING, label: 'รอยืนยัน', count: statusCounts[BookingStatus.PENDING], color: 'amber' },
                { id: BookingStatus.CONFIRMED, label: 'ยืนยันแล้ว', count: statusCounts[BookingStatus.CONFIRMED], color: 'emerald' },
                { id: BookingStatus.COMPLETED, label: 'ตรวจเสร็จแล้ว', count: statusCounts[BookingStatus.COMPLETED], color: 'indigo' },
                { id: BookingStatus.CANCELLED, label: 'ยกเลิก', count: statusCounts[BookingStatus.CANCELLED], color: 'rose' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveFilter(tab.id as any)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl whitespace-nowrap text-sm font-bold transition-all border ${
                    activeFilter === tab.id
                    ? `bg-${tab.color}-600 text-white border-${tab.color}-600 shadow-lg shadow-${tab.color}-200`
                    : `bg-white text-slate-500 border-slate-100 hover:bg-slate-50 hover:border-slate-200`
                  }`}
                >
                  {tab.id === BookingStatus.PENDING && <Clock size={14} />}
                  {tab.id === BookingStatus.CONFIRMED && <Check size={14} />}
                  {tab.id === BookingStatus.COMPLETED && <CheckCircle2 size={14} />}
                  {tab.id === BookingStatus.CANCELLED && <XCircle size={14} />}
                  {tab.label}
                  <span className={`px-1.5 py-0.5 rounded-lg text-[10px] ${
                    activeFilter === tab.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredBookings.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed text-slate-400 font-bold">ไม่พบข้อมูลการจองสำหรับเงื่อนไขนี้</div>
            ) : (
              filteredBookings.map(b => {
                const styles = getServiceTypeStyles(b.serviceType);
                return (
                  <div key={b.id} className={`p-6 rounded-3xl border shadow-sm flex flex-col md:flex-row justify-between gap-6 transition-all hover:shadow-md ${styles.bg} ${styles.border}`}>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3 mb-2">
                        <span className="text-xs font-mono font-black text-slate-500 bg-white/80 border border-slate-100 px-2 py-1 rounded-lg">{b.id}</span>
                        <h3 className="text-lg font-bold text-slate-800">{b.companyName}</h3>
                        <span className={`text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-wider flex items-center gap-1.5 ${styles.badge}`}>
                          <styles.icon size={12} /> {styles.label}
                        </span>
                        <div className="ml-auto md:ml-0">
                           {b.status === BookingStatus.PENDING && <span className="bg-amber-50 text-amber-600 text-[10px] px-2 py-1 rounded-full font-bold uppercase tracking-wider border border-amber-100">Pending</span>}
                           {b.status === BookingStatus.CONFIRMED && <span className="bg-emerald-50 text-emerald-600 text-[10px] px-2 py-1 rounded-full font-bold uppercase tracking-wider border border-emerald-100">Confirmed</span>}
                           {b.status === BookingStatus.COMPLETED && <span className="bg-indigo-50 text-indigo-600 text-[10px] px-2 py-1 rounded-full font-bold uppercase tracking-wider border border-indigo-100">Completed</span>}
                           {b.status === BookingStatus.CANCELLED && <span className="bg-rose-50 text-rose-600 text-[10px] px-2 py-1 rounded-full font-bold uppercase tracking-wider border border-rose-100">Cancelled</span>}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm text-slate-500 mt-3">
                        <div className="flex items-center gap-2 font-bold text-indigo-600"><Calendar size={14}/> {b.bookingDate}</div>
                        <div className="flex items-center gap-2"><Users size={14}/> {b.employeeCount} คน</div>
                        <div className="flex items-center gap-2"><Phone size={14}/> {b.phone}</div>
                        <div className="flex items-center gap-2 truncate"><Mail size={14}/> {b.email}</div>
                      </div>
                      
                      {b.partnerId && (
                        <div className="mt-2 text-[10px] font-bold text-violet-600 bg-violet-50 px-2 py-1 rounded-lg inline-flex items-center gap-1">
                          <Link size={10} /> ตรวจร่วมกับ: {bookings.find(pb => pb.id === b.partnerId)?.companyName || 'ไม่พบข้อมูล'}
                        </div>
                      )}

                      <div className="mt-3 text-xs text-slate-400 flex items-start gap-2 bg-white/60 p-3 rounded-xl border border-slate-100">
                          <MapPin size={12} className="mt-0.5 flex-shrink-0 text-indigo-400"/> {b.address}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 min-w-[150px] justify-center">
                      <button onClick={() => setEditingBooking(b)} className="w-full py-2.5 bg-white text-slate-600 border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50 flex items-center justify-center gap-2"><Edit size={14} /> แก้ไขข้อมูล</button>
                      {b.status === BookingStatus.PENDING && <button onClick={() => onUpdateStatus(b.id, BookingStatus.CONFIRMED)} className="w-full py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md hover:bg-emerald-700">ยืนยัน</button>}
                      {b.status === BookingStatus.CONFIRMED && <button onClick={() => onUpdateStatus(b.id, BookingStatus.COMPLETED)} className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-md hover:bg-indigo-700">ตรวจเสร็จแล้ว</button>}
                      {b.status !== BookingStatus.CANCELLED && b.status !== BookingStatus.COMPLETED && <button onClick={() => onUpdateStatus(b.id, BookingStatus.CANCELLED)} className="w-full py-2.5 bg-white text-rose-500 border border-rose-100 rounded-xl text-xs font-bold hover:bg-rose-50">ยกเลิก</button>}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border animate-in zoom-in-95 duration-500">
          <div className="flex items-center justify-between mb-8 px-4">
             <div>
               <h3 className="text-xl font-black text-slate-800">{monthsTh[currentDate.getMonth()]} {currentDate.getFullYear() + 543}</h3>
               <p className="text-sm text-slate-400 font-medium">คลิกวันที่เพื่อ จัดการคิว หรือ กำหนดวันหยุด</p>
             </div>
             <div className="flex gap-2">
               <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-slate-50 rounded-xl border transition-all disabled:opacity-30" disabled={currentDate.getMonth() <= 2}>
                 <ChevronLeft size={20} />
               </button>
               <button onClick={() => changeMonth(1)} className="p-2 hover:bg-slate-50 rounded-xl border transition-all disabled:opacity-30" disabled={currentDate.getMonth() >= 8}>
                 <ChevronRight size={20} />
               </button>
             </div>
          </div>

          <div className="grid grid-cols-7 gap-px bg-slate-100 border border-slate-100 rounded-2xl overflow-hidden shadow-inner">
            {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map(d => (
              <div key={d} className="text-center py-4 bg-slate-50 text-xs font-bold text-slate-400 uppercase tracking-widest">{d}</div>
            ))}
            
            {Array.from({ length: firstDayOfMonth(2026, currentDate.getMonth()) }).map((_, i) => (
              <div key={`empty-${i}`} className="min-h-[120px] bg-slate-50/50"></div>
            ))}

            {Array.from({ length: daysInMonth(2026, currentDate.getMonth()) }).map((_, i) => {
              const day = i + 1;
              const dateObj = new Date(2026, currentDate.getMonth(), day);
              const dateStr = dateObj.toISOString().split('T')[0];
              const holiday = holidays.find(h => h.date === dateStr);
              const dayBookings = bookings.filter(b => b.bookingDate === dateStr && b.status !== BookingStatus.CANCELLED);
              const isToday = new Date().toISOString().split('T')[0] === dateStr;

              return (
                <div 
                  key={day} 
                  onClick={() => setDayActionDate(dateStr)}
                  className={`min-h-[120px] p-2 flex flex-col gap-1 transition-all hover:bg-slate-50 cursor-pointer border-t border-l border-slate-50 group relative ${holiday ? 'bg-rose-50/50' : 'bg-white'}`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold transition-all ${
                      isToday ? 'bg-emerald-600 text-white' : 
                      holiday ? 'bg-rose-200 text-rose-700' : 'text-slate-400 group-hover:text-emerald-600'
                    }`}>
                      {day}
                    </span>
                    <Plus size={14} className="text-slate-100 group-hover:text-emerald-400 transition-colors" />
                  </div>

                  {holiday && (
                    <div className="text-[9px] font-bold text-rose-500 bg-rose-100/50 px-1.5 py-0.5 rounded truncate shadow-sm mb-1" title={holiday.name}>
                      {holiday.name}
                    </div>
                  )}
                  
                  <div className="flex flex-col gap-1 overflow-y-auto max-h-[80px] no-scrollbar">
                    {dayBookings.map(b => (
                      <div 
                        key={b.id} 
                        className={`text-[9px] px-1.5 py-0.5 rounded border font-bold truncate transition-all shadow-sm ${
                          b.serviceType === ServiceType.HOSPITAL ? 'bg-emerald-50 border-emerald-100 text-emerald-700' :
                          b.serviceType === ServiceType.ONSITE ? 'bg-indigo-50 border-indigo-100 text-indigo-700' :
                          'bg-violet-50 border-violet-100 text-violet-700'
                        }`}
                        title={`${b.companyName} (${b.employeeCount} คน)`}
                      >
                        {b.companyName} ({b.employeeCount})
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="mt-8 flex flex-wrap gap-4 px-6 py-4 bg-slate-50 rounded-2xl border border-dashed text-[10px] font-black uppercase tracking-widest text-slate-400">
             <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> ตรวจที่รพ.</div>
             <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> ออกตรวจถึงที่</div>
             <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-violet-500" /> ตรวจร่วม</div>
             <div className="flex items-center gap-1.5 ml-auto text-rose-500 flex-row items-center"><Umbrella size={12} className="mr-1"/> วันหยุดโรงพยาบาล</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffTab;
