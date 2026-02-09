
import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  ClipboardCheck, 
  Search, 
  UserCog, 
  LayoutDashboard, 
  Bell,
  Stethoscope,
  CheckCircle2,
  X,
  Copy,
  Printer
} from 'lucide-react';
import { Booking, BookingStatus, ServiceType, AppConfig, Holiday } from './types';
import CalendarTab from './components/CalendarTab';
import BookingTab from './components/BookingTab';
import MyBookingsTab from './components/MyBookingsTab';
import StaffTab from './components/StaffTab';
import DashboardTab from './components/DashboardTab';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'calendar' | 'booking' | 'my' | 'staff' | 'dashboard'>('calendar');
  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('ppk_bookings');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [holidays, setHolidays] = useState<Holiday[]>(() => {
    const saved = localStorage.getItem('ppk_holidays');
    return saved ? JSON.parse(saved) : [];
  });

  const [config, setConfig] = useState<AppConfig>(() => {
    const saved = localStorage.getItem('ppk_config');
    return saved ? JSON.parse(saved) : {
      hospitalName: 'โรงพยาบาลพระปกเกล้า',
      targetGoal: 10000
    };
  });

  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const [lastBooking, setLastBooking] = useState<Booking | null>(null);

  useEffect(() => {
    localStorage.setItem('ppk_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('ppk_holidays', JSON.stringify(holidays));
  }, [holidays]);

  useEffect(() => {
    localStorage.setItem('ppk_config', JSON.stringify(config));
  }, [config]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const addBooking = (newBooking: Omit<Booking, 'id' | 'status' | 'createdAt'>) => {
    const booking: Booking = {
      ...newBooking,
      id: 'BK-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      status: BookingStatus.PENDING,
      createdAt: new Date().toISOString()
    };
    setBookings(prev => [booking, ...prev]);
    setLastBooking(booking);
    showToast('ส่งคำขอจองคิวเรียบร้อยแล้ว');
  };

  const updateBooking = (updatedBooking: Booking) => {
    setBookings(prev => prev.map(b => b.id === updatedBooking.id ? updatedBooking : b));
    showToast('อัปเดตข้อมูลเรียบร้อย');
  };

  const updateStatus = (id: string, status: BookingStatus) => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
    showToast(`เปลี่ยนสถานะเป็น ${status === BookingStatus.CONFIRMED ? 'ยืนยันแล้ว' : status === BookingStatus.COMPLETED ? 'ตรวจเสร็จสิ้น' : 'ยกเลิกแล้ว'}`);
  };

  const addHoliday = (holiday: Holiday) => {
    setHolidays(prev => [...prev.filter(h => h.date !== holiday.date), holiday]);
    showToast(`เพิ่มวันหยุด: ${holiday.name}`);
  };

  const removeHoliday = (date: string) => {
    setHolidays(prev => prev.filter(h => h.date !== date));
    showToast('ลบวันหยุดเรียบร้อย');
  };

  const navItems = [
    { id: 'calendar', label: 'ปฏิทิน', icon: Calendar },
    { id: 'booking', label: 'จองคิว', icon: ClipboardCheck },
    { id: 'my', label: 'การจองของฉัน', icon: Search },
    { id: 'staff', label: 'เจ้าหน้าที่', icon: UserCog },
    { id: 'dashboard', label: 'แดชบอร์ด', icon: LayoutDashboard },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-['Prompt']">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 rounded-full shadow-2xl text-white transition-all transform animate-in slide-in-from-bottom-2 ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
          {toast.message}
        </div>
      )}

      {/* Success Modal */}
      {lastBooking && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl p-8 text-center animate-in zoom-in-95 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500"></div>
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <CheckCircle2 size={48} />
            </div>
            <h3 className="text-2xl font-black text-slate-800 mb-2">จองคิวสำเร็จ!</h3>
            <p className="text-slate-500 mb-8 font-medium">เจ้าหน้าที่จะตรวจสอบและติดต่อกลับโดยเร็วที่สุด</p>
            
            <div className="bg-slate-50 rounded-2xl p-6 mb-8 text-left border border-slate-100">
              <div className="flex justify-between items-center mb-4 border-b border-slate-200 pb-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">หมายเลขการจอง</span>
                <span className="text-lg font-black text-emerald-600 font-mono">{lastBooking.id}</span>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">สถานประกอบการ:</span>
                  <span className="font-bold text-slate-700">{lastBooking.companyName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">วันที่จอง:</span>
                  <span className="font-bold text-slate-700">{lastBooking.bookingDate}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">ประเภทบริการ:</span>
                  <span className="font-bold text-slate-700">
                    {lastBooking.serviceType === ServiceType.HOSPITAL ? 'ตรวจที่รพ.' : lastBooking.serviceType === ServiceType.ONSITE ? 'ออกตรวจถึงที่' : 'ตรวจร่วม'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(lastBooking.id);
                  showToast('คัดลอกรหัสการจองแล้ว');
                }}
                className="flex items-center justify-center gap-2 py-3.5 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-all"
              >
                <Copy size={18} /> คัดลอกรหัส
              </button>
              <button 
                onClick={() => setLastBooking(null)}
                className="flex items-center justify-center gap-2 py-3.5 bg-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all"
              >
                ตกลง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-50 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-emerald-600 to-indigo-700 py-3">
          <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
             <div className="flex items-center gap-3 text-white">
                <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                   <Stethoscope size={22} />
                </div>
                <div>
                  <h1 className="font-bold text-lg leading-tight tracking-tight">PPK Active Health</h1>
                  <p className="text-[10px] opacity-80 font-medium uppercase tracking-widest">{config.hospitalName}</p>
                </div>
             </div>
             <div className="hidden md:flex items-center gap-2 text-white/80 text-xs font-bold bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10">
                <Bell size={14} />
                <span>มีนาคม - กันยายน 2569</span>
             </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 overflow-x-auto no-scrollbar">
          <nav className="flex items-center gap-2 md:gap-4 h-16 min-w-max">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`relative flex items-center gap-2 px-4 h-full transition-all group ${
                  activeTab === item.id 
                  ? 'text-emerald-700 font-bold' 
                  : 'text-slate-500 hover:text-slate-800 font-medium'
                }`}
              >
                <item.icon size={18} className={activeTab === item.id ? 'text-emerald-600' : 'text-slate-400 group-hover:text-slate-600'} />
                <span className="whitespace-nowrap text-sm md:text-base">{item.label}</span>
                {activeTab === item.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-600 rounded-t-full shadow-[0_-2px_8px_rgba(5,150,105,0.4)]" />
                )}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
          <div className="max-w-6xl mx-auto">
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              {activeTab === 'calendar' && <CalendarTab bookings={bookings} holidays={holidays} />}
              {activeTab === 'booking' && <BookingTab onSubmit={(b) => addBooking(b)} bookings={bookings} holidays={holidays} />}
              {activeTab === 'my' && <MyBookingsTab bookings={bookings} />}
              {activeTab === 'staff' && (
                <StaffTab 
                  bookings={bookings} 
                  holidays={holidays}
                  onUpdateStatus={updateStatus} 
                  onUpdateBooking={updateBooking}
                  onAddBooking={addBooking}
                  onAddHoliday={addHoliday}
                  onRemoveHoliday={removeHoliday}
                  config={config}
                  setConfig={setConfig}
                />
              )}
              {activeTab === 'dashboard' && <DashboardTab bookings={bookings} config={config} />}
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-10 mt-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 border-b border-slate-800 pb-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-slate-900 shadow-xl shadow-emerald-500/20">
                <Stethoscope size={24} />
              </div>
              <div>
                <h2 className="text-white font-bold text-lg">PPK Active Health</h2>
                <p className="text-xs">{config.hospitalName}</p>
              </div>
            </div>
            <div className="flex gap-8 text-sm font-semibold uppercase tracking-widest">
              <span>Precision</span>
              <span>Efficiency</span>
              <span>Health</span>
            </div>
          </div>
          <div className="mt-8 flex flex-col md:flex-row justify-between items-center text-xs gap-4">
            <p>© 2026 {config.hospitalName}. All rights reserved.</p>
            <div className="flex gap-4">
              <span className="bg-slate-800 px-3 py-1 rounded-full text-slate-300 font-bold border border-slate-700">VERSION 21.1</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
