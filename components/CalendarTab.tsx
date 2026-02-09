
import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Info, CalendarOff } from 'lucide-react';
import { Booking, ServiceType, Holiday } from '../types';

interface Props {
  bookings: Booking[];
  holidays: Holiday[];
}

const CalendarTab: React.FC<Props> = ({ bookings, holidays }) => {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 2, 1)); // Start at March 2026

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const changeMonth = (offset: number) => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1);
    // Limit range March - Sept 2026
    if (newDate >= new Date(2026, 2, 1) && newDate <= new Date(2026, 8, 1)) {
      setCurrentDate(newDate);
    }
  };

  const getDayStatus = (day: number) => {
    const dateStr = new Date(2026, currentDate.getMonth(), day).toISOString().split('T')[0];
    const dayOfWeek = new Date(2026, currentDate.getMonth(), day).getDay(); // 0=Sun, 2=Tue, 3=Wed, 4=Thu, 5=Fri
    
    const holiday = holidays.find(h => h.date === dateStr);
    const dayBookings = bookings.filter(b => b.bookingDate.startsWith(dateStr));
    const totalPeople = dayBookings.reduce((sum, b) => sum + b.employeeCount, 0);

    let type: 'hospital' | 'onsite' | 'holiday' | 'none' = 'none';
    if (holiday) {
      type = 'holiday';
    } else {
      if (dayOfWeek === 2 || dayOfWeek === 4) type = 'hospital';
      if (dayOfWeek === 3 || dayOfWeek === 5) type = 'onsite';
    }

    return { type, count: dayBookings.length, people: totalPeople, holidayName: holiday?.name };
  };

  const monthsTh = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
    "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-white rounded-3xl shadow-sm border p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">ปฏิทินแผนการตรวจสุขภาพ</h2>
            <p className="text-slate-500">มีนาคม - กันยายน 2569</p>
          </div>
          
          <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-xl">
            <button 
              onClick={() => changeMonth(-1)}
              className="p-2 hover:bg-white rounded-lg transition-all"
            >
              <ChevronLeft />
            </button>
            <span className="px-4 font-semibold text-emerald-700 min-w-[140px] text-center">
              {monthsTh[currentDate.getMonth()]} {currentDate.getFullYear() + 543}
            </span>
            <button 
              onClick={() => changeMonth(1)}
              className="p-2 hover:bg-white rounded-lg transition-all"
            >
              <ChevronRight />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-4">
          {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map(d => (
            <div key={d} className="text-center py-2 text-sm font-bold text-slate-400">{d}</div>
          ))}
          
          {Array.from({ length: firstDayOfMonth(2026, currentDate.getMonth()) }).map((_, i) => (
            <div key={`empty-${i}`} className="h-24 md:h-32 rounded-2xl bg-slate-50/50"></div>
          ))}

          {Array.from({ length: daysInMonth(2026, currentDate.getMonth()) }).map((_, i) => {
            const day = i + 1;
            const status = getDayStatus(day);
            return (
              <div key={day} className={`h-24 md:h-32 rounded-2xl border p-2 flex flex-col justify-between transition-all hover:shadow-md ${
                status.type === 'holiday' ? 'bg-rose-50 border-rose-100' :
                status.type === 'hospital' ? 'bg-emerald-50/50 border-emerald-100' : 
                status.type === 'onsite' ? 'bg-indigo-50/50 border-indigo-100' : 'bg-white'
              }`}>
                <div className="flex justify-between items-start">
                  <span className={`font-bold ${status.type === 'holiday' ? 'text-rose-600' : 'text-slate-700'}`}>{day}</span>
                  {status.type === 'holiday' && <CalendarOff size={14} className="text-rose-400" />}
                </div>
                
                <div className="flex flex-col gap-1">
                  {status.type === 'holiday' && (
                    <span className="text-[9px] md:text-[10px] font-bold text-rose-500 leading-tight">
                      {status.holidayName || 'วันหยุด'}
                    </span>
                  )}
                  {status.type === 'hospital' && (
                    <span className="text-[10px] md:text-xs font-bold text-emerald-600 flex items-center gap-1">
                      🏥 รพ.
                    </span>
                  )}
                  {status.type === 'onsite' && (
                    <span className="text-[10px] md:text-xs font-bold text-indigo-600 flex items-center gap-1">
                      🚐 ออกตรวจ
                    </span>
                  )}
                  {status.count > 0 && (
                    <div className="mt-1">
                      <div className="text-[9px] md:text-[10px] bg-white border px-1.5 py-0.5 rounded-full inline-block font-medium">
                        {status.count} คิว / {status.people} คน
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border shadow-sm border-l-8 border-l-emerald-500">
          <h4 className="font-bold text-emerald-800 mb-2">ตรวจที่โรงพยาบาล</h4>
          <p className="text-sm text-slate-600">สำหรับบริษัทเล็ก (&lt; 50 คน)</p>
          <p className="text-sm font-bold mt-2 text-emerald-600">อังคาร / พฤหัสบดี</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border shadow-sm border-l-8 border-l-indigo-500">
          <h4 className="font-bold text-indigo-800 mb-2">ออกตรวจถึงที่</h4>
          <p className="text-sm text-slate-600">สำหรับพนักงาน 50-300 คน</p>
          <p className="text-sm font-bold mt-2 text-indigo-600">พุธ / ศุกร์</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border shadow-sm border-l-8 border-l-violet-500">
          <h4 className="font-bold text-violet-800 mb-2">ตรวจร่วมกับบริษัทอื่น</h4>
          <p className="text-sm text-slate-600">ออกตรวจถึงที่ (&lt; 50 คน)</p>
          <p className="text-sm font-bold mt-2 text-violet-600">พุธ / ศุกร์</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border shadow-sm border-l-8 border-l-rose-400">
          <h4 className="font-bold text-rose-800 mb-2">วันหยุด</h4>
          <p className="text-sm text-slate-600">งดให้บริการชั่วคราว</p>
          <p className="text-sm font-bold mt-2 text-rose-600">ตามประกาศโรงพยาบาล</p>
        </div>
      </div>
    </div>
  );
};

export default CalendarTab;
