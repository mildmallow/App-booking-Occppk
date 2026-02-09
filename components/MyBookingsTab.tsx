
import React, { useState } from 'react';
import { Booking, BookingStatus, ServiceType } from '../types';
import { Search, Building2, Calendar, Phone, CheckCircle2, Clock, XCircle, ChevronRight, ClipboardCheck, Mail } from 'lucide-react';

interface Props {
  bookings: Booking[];
}

const MyBookingsTab: React.FC<Props> = ({ bookings }) => {
  const [query, setQuery] = useState('');

  const filtered = bookings.filter(b => 
    (b.companyName || '').toLowerCase().includes(query.toLowerCase()) || 
    (b.phone || '').includes(query) ||
    (b.id || '').toLowerCase().includes(query.toLowerCase())
  );

  const maskPhone = (phone: string | null | undefined) => {
    if (!phone) return '';
    if (phone.length < 10) return phone;
    return phone.substring(0, 3) + "-XXX-" + phone.substring(7);
  };

  const maskEmail = (email: string | null | undefined) => {
    if (!email) return '';
    const parts = email.split('@');
    if (parts.length < 2) return email;
    return parts[0].substring(0, 2) + "•••@" + parts[1];
  };

  const getStatusBadge = (status: BookingStatus) => {
    switch(status) {
      case BookingStatus.PENDING: 
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-[10px] font-black border border-amber-100 uppercase"><Clock size={12}/> รอยืนยัน</span>;
      case BookingStatus.CONFIRMED:
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black border border-emerald-100 uppercase"><CheckCircle2 size={12}/> ยืนยันแล้ว</span>;
      case BookingStatus.COMPLETED:
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black border border-indigo-100 uppercase"><CheckCircle2 size={12}/> ตรวจเสร็จสิ้น</span>;
      case BookingStatus.CANCELLED:
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-rose-50 text-rose-600 rounded-full text-[10px] font-black border border-rose-100 uppercase"><XCircle size={12}/> ยกเลิก</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
        <h2 className="text-2xl font-black text-slate-800 mb-2">ติดตามสถานะการจอง</h2>
        <p className="text-slate-400 mb-8 text-sm">ค้นหาด้วยรหัสการจอง, ชื่อบริษัท หรือเบอร์โทรศัพท์</p>
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={24} />
          <input 
            className="w-full pl-14 pr-6 py-5 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all text-lg font-medium"
            placeholder="เช่น BK-XXXXXX หรือ 081XXXXXXX"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {query && filtered.length === 0 && (
          <div className="text-center py-20 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-200">
            <Search size={48} className="mx-auto text-slate-200 mb-4" />
            <p className="text-slate-400 font-bold">ไม่พบข้อมูลการจองที่คุณค้นหา</p>
            <p className="text-xs text-slate-300">กรุณาตรวจสอบความถูกต้องของข้อมูลอีกครั้ง</p>
          </div>
        )}

        {filtered.map(booking => (
          <div key={booking.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:translate-x-1 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-6 group">
            <div className="flex gap-5 items-start">
              <div className={`p-4 rounded-2xl shadow-inner ${
                booking.serviceType === ServiceType.HOSPITAL ? 'bg-emerald-50 text-emerald-600' : 
                booking.serviceType === ServiceType.ONSITE ? 'bg-indigo-50 text-indigo-600' : 'bg-violet-50 text-violet-600'
              }`}>
                <Building2 size={28} />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded leading-none">{booking.id}</span>
                  <h3 className="font-black text-lg text-slate-800 leading-none">{booking.companyName}</h3>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-slate-400">
                  <div className="flex items-center gap-1.5"><Calendar size={14} className="text-slate-300"/> {booking.bookingDate}</div>
                  <div className="flex items-center gap-1.5"><Phone size={14} className="text-slate-300"/> {maskPhone(booking.phone)}</div>
                  <div className="flex items-center gap-1.5"><Mail size={14} className="text-slate-300"/> {maskEmail(booking.email)}</div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-6 self-end md:self-center">
              {getStatusBadge(booking.status)}
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-slate-200 group-hover:bg-slate-50 group-hover:text-emerald-500 transition-all">
                <ChevronRight size={24} />
              </div>
            </div>
          </div>
        ))}

        {!query && bookings.length === 0 && (
          <div className="text-center py-20 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-200">
             <ClipboardCheck className="mx-auto text-slate-100 mb-6" size={64} />
             <p className="text-slate-400 font-bold">ยังไม่มีประวัติการจองในระบบ</p>
             <button 
               onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
               className="mt-4 text-emerald-600 font-black text-sm hover:underline"
             >
               เริ่มการจองใหม่ตอนนี้
             </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookingsTab;
