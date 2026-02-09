
import React, { useState, useMemo } from 'react';
import { Booking, BookingStatus, AppConfig, ServiceType } from '../types';
import { LayoutDashboard, Users, Clock, CheckCircle2, TrendingUp, Lock, ArrowRight, Hospital, Truck, UserCheck, FileSpreadsheet, MapPin, Building2, Globe } from 'lucide-react';

interface Props {
  bookings: Booking[];
  config: AppConfig;
}

const DashboardTab: React.FC<Props> = ({ bookings, config }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'mildmallow') {
      setIsLoggedIn(true);
    } else {
      alert('รหัสผ่านไม่ถูกต้อง');
    }
  };

  // Group bookings by date to identify "trips" (outreach missions)
  const tripAnalysis = useMemo(() => {
    const onsiteBookings = bookings.filter(b => 
      b.status !== BookingStatus.CANCELLED && 
      (b.serviceType === ServiceType.ONSITE || b.serviceType === ServiceType.PARTNER)
    );

    const groups: Record<string, { totalPeople: number, companies: string[] }> = {};
    
    onsiteBookings.forEach(b => {
      if (!groups[b.bookingDate]) {
        groups[b.bookingDate] = { totalPeople: 0, companies: [] };
      }
      groups[b.bookingDate].totalPeople += b.employeeCount;
      groups[b.bookingDate].companies.push(b.companyName);
    });

    const trips = Object.values(groups);
    
    return {
      plan1: trips.filter(t => t.totalPeople >= 50 && t.totalPeople <= 100).length,
      plan2: trips.filter(t => t.totalPeople >= 101 && t.totalPeople <= 200).length,
      plan3: trips.filter(t => t.totalPeople >= 201 && t.totalPeople <= 300).length,
      totalTrips: trips.length
    };
  }, [bookings]);

  const stats = useMemo(() => {
    const activeBookings = bookings.filter(b => b.status !== BookingStatus.CANCELLED);
    const hospitalBookings = activeBookings.filter(b => b.serviceType === ServiceType.HOSPITAL);
    const outreachBookings = activeBookings.filter(b => b.serviceType === ServiceType.ONSITE || b.serviceType === ServiceType.PARTNER);
    
    return {
      total: bookings.length,
      pending: bookings.filter(b => b.status === BookingStatus.PENDING).length,
      confirmed: bookings.filter(b => b.status === BookingStatus.CONFIRMED).length,
      completed: bookings.filter(b => b.status === BookingStatus.COMPLETED).length,
      totalEmployees: activeBookings.reduce((sum, b) => sum + b.employeeCount, 0),
      hospitalType: bookings.filter(b => b.serviceType === ServiceType.HOSPITAL).length,
      onsiteType: bookings.filter(b => b.serviceType === ServiceType.ONSITE).length,
      partnerType: bookings.filter(b => b.serviceType === ServiceType.PARTNER).length,
      // Hospital summary
      hospitalEstablishments: hospitalBookings.length,
      hospitalEmployees: hospitalBookings.reduce((sum, b) => sum + b.employeeCount, 0),
      // Outreach summary
      outreachEstablishments: outreachBookings.length,
      outreachEmployees: outreachBookings.reduce((sum, b) => sum + b.employeeCount, 0),
    };
  }, [bookings]);

  const plans = [
    { name: 'แผนที่ 1: พนักงาน 50-100 คน', freq: 10, actual: tripAnalysis.plan1 },
    { name: 'แผนที่ 2: พนักงาน 101-200 คน', freq: 25, actual: tripAnalysis.plan2 },
    { name: 'แผนที่ 3: พนักงาน 201-300 คน', freq: 15, actual: tripAnalysis.plan3 },
  ];

  const exportStatsCSV = () => {
    const headers = ["หัวข้อ", "ค่าสถิติ", "หน่วย"];
    const rows = [
      ["เป้าหมายการตรวจ", config.targetGoal, "คน"],
      ["ตรวจแล้วจริง (สะสม)", stats.totalEmployees, "คน"],
      ["ความคืบหน้า (%)", ((stats.totalEmployees / config.targetGoal) * 100).toFixed(2), "%"],
      ["จำนวนการจองทั้งหมด", stats.total, "คิว"],
      ["จำนวนวันออกหน่วยจริง", tripAnalysis.totalTrips, "วัน"],
      ["ตรวจที่รพ. (สถานประกอบการ)", stats.hospitalEstablishments, "แห่ง"],
      ["ตรวจที่รพ. (พนักงานรวม)", stats.hospitalEmployees, "คน"],
      ["ออกหน่วยนอก (สถานประกอบการ)", stats.outreachEstablishments, "แห่ง"],
      ["ออกหน่วยนอก (พนักงานรวม)", stats.outreachEmployees, "คน"],
      ["รอยืนยัน", stats.pending, "คิว"],
      ["ยืนยันแล้ว", stats.confirmed, "คิว"],
      ["ตรวจเสร็จสิ้นแล้ว", stats.completed, "คิว"],
      ["ประเภท: ตรวจที่รพ.", stats.hospitalType, "คิว"],
      ["ประเภท: ออกตรวจถึงที่", stats.onsiteType, "คิว"],
      ["ประเภท: ตรวจร่วม", stats.partnerType, "คิว"]
    ];

    const csvContent = [
      "\uFEFF" + headers.join(","),
      ...rows.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `dashboard_stats_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const progress = Math.min(100, (stats.totalEmployees / config.targetGoal) * 100);

  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto py-20 animate-in zoom-in duration-300">
        <div className="bg-white p-8 rounded-3xl shadow-xl border text-center">
          <div className="w-16 h-16 bg-violet-100 text-violet-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">แผงควบคุมสถิติ</h2>
          <p className="text-slate-500 mb-8 text-sm">กรุณากรอกรหัสผ่านเพื่อเข้าใช้งาน</p>
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="password"
              className="w-full px-4 py-4 rounded-2xl bg-slate-50 border focus:ring-2 focus:ring-violet-500 outline-none text-center text-xl tracking-[0.5em]"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoFocus
            />
            <button className="w-full bg-violet-600 text-white font-bold py-4 rounded-2xl hover:bg-violet-700 transition-all shadow-lg shadow-violet-100">
              เข้าสู่ระบบ
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <LayoutDashboard className="text-violet-600" /> แดชบอร์ดสรุปผล
        </h2>
        <button 
          onClick={exportStatsCSV}
          className="flex items-center gap-2 px-6 py-2.5 bg-violet-50 text-violet-700 rounded-2xl text-sm font-bold border border-violet-100 hover:bg-violet-100 transition-all shadow-sm"
        >
          <FileSpreadsheet size={18} /> ส่งออกรายงานสถิติ
        </button>
      </div>

      {/* Progress Section */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-50 rounded-full -mr-32 -mt-32 -z-10 opacity-50"></div>
        <div className="flex flex-col md:flex-row justify-between items-end mb-6">
          <div>
            <p className="text-slate-500 font-bold mb-1 uppercase text-xs tracking-widest">ความคืบหน้าเป้าหมายการตรวจ</p>
            <h3 className="text-5xl font-black text-slate-800 tracking-tight">
              {stats.totalEmployees.toLocaleString()} <span className="text-2xl font-medium text-slate-400">/ {config.targetGoal.toLocaleString()} คน</span>
            </h3>
          </div>
          <div className="text-right">
            <span className="text-3xl font-black text-violet-600">{progress.toFixed(1)}%</span>
          </div>
        </div>
        <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-emerald-400 to-violet-600 rounded-full transition-all duration-1000 ease-out shadow-inner"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'การจองทั้งหมด', val: stats.total, icon: Clock, color: 'emerald', unit: 'คิว' },
          { label: 'วันออกหน่วยจริง', val: tripAnalysis.totalTrips, icon: MapPin, color: 'indigo', unit: 'วัน' },
          { label: 'พนักงานสะสมจริง', val: stats.totalEmployees, icon: CheckCircle2, color: 'emerald', unit: 'คน' },
          { label: 'เป้าหมายประจำปี', val: config.targetGoal, icon: TrendingUp, color: 'violet', unit: 'คน' },
        ].map((item, idx) => (
          <div key={idx} className="bg-white p-6 rounded-[2rem] border shadow-sm flex flex-col items-center text-center">
            <div className={`p-3 bg-${item.color}-50 text-${item.color}-600 rounded-2xl mb-4`}>
              <item.icon size={24} />
            </div>
            <p className="text-[10px] font-black text-slate-400 mb-1 uppercase tracking-widest">{item.label}</p>
            <h4 className="text-2xl font-black text-slate-800">{item.val.toLocaleString()} <span className="text-sm font-medium text-slate-400">{item.unit}</span></h4>
          </div>
        ))}
      </div>

      {/* Combined Summaries Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hospital Summary */}
        <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 p-8 rounded-[2.5rem] shadow-xl text-white">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
              <Hospital size={24} />
            </div>
            <h3 className="text-xl font-bold leading-tight">สรุปมาตรวจที่โรงพยาบาล<br/><span className="text-sm opacity-80 font-normal">(Hospital Check-up)</span></h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur-md p-5 rounded-3xl border border-white/10 flex flex-col justify-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-100 opacity-70 mb-1">สถานประกอบการ</p>
              <h4 className="text-3xl font-black">{stats.hospitalEstablishments.toLocaleString()} <span className="text-sm font-medium">แห่ง</span></h4>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-5 rounded-3xl border border-white/10 flex flex-col justify-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-100 opacity-70 mb-1">พนักงานรวม</p>
              <h4 className="text-3xl font-black">{stats.hospitalEmployees.toLocaleString()} <span className="text-sm font-medium">คน</span></h4>
            </div>
          </div>
        </div>

        {/* Outreach Summary */}
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 rounded-[2.5rem] shadow-xl text-white">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
              <Truck size={24} />
            </div>
            <h3 className="text-xl font-bold leading-tight">สรุปออกตรวจนอกสถานที่<br/><span className="text-sm opacity-80 font-normal">(Outreach Check-up)</span></h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur-md p-5 rounded-3xl border border-white/10 flex flex-col justify-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-indigo-100 opacity-70 mb-1">สถานประกอบการ</p>
              <h4 className="text-3xl font-black">{stats.outreachEstablishments.toLocaleString()} <span className="text-sm font-medium">แห่ง</span></h4>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-5 rounded-3xl border border-white/10 flex flex-col justify-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-indigo-100 opacity-70 mb-1">พนักงานรวม</p>
              <h4 className="text-3xl font-black">{stats.outreachEmployees.toLocaleString()} <span className="text-sm font-medium">คน</span></h4>
            </div>
          </div>
        </div>
      </div>

      {/* Service Type Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'ตรวจที่โรงพยาบาล', val: stats.hospitalType, icon: Hospital, color: 'bg-emerald-500' },
          { label: 'ออกตรวจถึงที่', val: stats.onsiteType, icon: Truck, color: 'bg-indigo-500' },
          { label: 'ตรวจร่วมกับบริษัทอื่น', val: stats.partnerType, icon: UserCheck, color: 'bg-violet-500' },
        ].map((type, idx) => (
          <div key={idx} className="bg-white p-6 rounded-3xl border shadow-sm flex items-center justify-between group hover:border-violet-200 transition-all">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 ${type.color} text-white rounded-2xl flex items-center justify-center shadow-lg`}>
                <type.icon size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">{type.label}</p>
                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">จำนวนการจอง</p>
              </div>
            </div>
            <div className="text-2xl font-black text-slate-700">{type.val} <span className="text-sm font-normal text-slate-400">คิว</span></div>
          </div>
        ))}
      </div>

      {/* Annual Plan Analysis */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border overflow-hidden">
        <div className="p-8 border-b bg-slate-50/50 flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-slate-800">วิเคราะห์แผนการตรวจประจำปี (Outreach Plans)</h3>
            <p className="text-sm text-slate-500">คำนวณจากการรวมจำนวนพนักงานที่จองในวันเดียวกัน (Trip Consolidation)</p>
          </div>
        </div>
        <div className="p-8">
          <div className="space-y-6">
            {plans.map((plan, idx) => (
              <div key={idx} className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-2xl border border-slate-100 hover:border-violet-100 transition-all group bg-white">
                <div className="flex-1">
                  <h4 className="font-bold text-slate-800 group-hover:text-violet-600 transition-colors">{plan.name}</h4>
                  <div className="flex gap-4 mt-2">
                    <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-2 py-1 rounded uppercase tracking-widest">เป้าหมาย {plan.freq} ครั้ง/ปี</span>
                    <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded uppercase tracking-widest">ดำเนินการแล้ว {plan.actual} ครั้ง</span>
                  </div>
                </div>
                <div className="flex gap-8 border-l border-slate-100 pl-8">
                  <div className="text-center min-w-[80px]">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">เป้าหมายปีนี้</p>
                    <p className="text-xl font-black text-slate-700">{plan.freq}</p>
                  </div>
                  <div className="text-center min-w-[80px]">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">ครั้งที่ตรวจจริง</p>
                    <p className="text-xl font-black text-indigo-600">{plan.actual}</p>
                  </div>
                  <div className="text-center min-w-[80px]">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">คงเหลือตามแผน</p>
                    <p className={`text-xl font-black ${Math.max(0, plan.freq - plan.actual) > 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
                      {Math.max(0, plan.freq - plan.actual)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-3">
             <div className="p-2 bg-amber-100 text-amber-600 rounded-lg shrink-0">
                <Clock size={16} />
             </div>
             <p className="text-xs text-amber-700 leading-relaxed font-medium">
               <strong>หมายเหตุ:</strong> ระบบจะนับ "ครั้งตรวจจริง" โดยอิงจากวันที่ออกหน่วย (One Date = One Trip) 
               หากในหนึ่งวันมีหลายสถานประกอบการจองร่วมกัน ระบบจะนำจำนวนพนักงานทั้งหมดมารวมกันเพื่อจัดเข้าแผนการตรวจที่เหมาะสม 
               เช่น หากบริษัท A (50 คน) และบริษัท B (60 คน) จองวันเดียวกัน จะนับเป็น 1 ครั้งตรวจในแผนที่ 2 (110 คน)
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardTab;
