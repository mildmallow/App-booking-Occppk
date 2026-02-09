
import React, { useState, useEffect, useMemo } from 'react';
import { Booking, ServiceType, Holiday } from '../types';
import { Users, Building2, Phone, Mail, User, ClipboardCheck, ChevronLeft, ChevronRight, CalendarOff, Home } from 'lucide-react';

// Simplified Thai Geography Data (Focusing on Chanthaburi as the primary area)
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
  onSubmit: (booking: Omit<Booking, 'id' | 'status' | 'createdAt'>) => void;
  bookings: Booking[];
  holidays: Holiday[];
}

const BookingTab: React.FC<Props> = ({ onSubmit, bookings, holidays }) => {
  const [formData, setFormData] = useState({
    companyName: '',
    contactName: '',
    phone: '',
    email: '',
    employeeCount: 0,
    serviceType: ServiceType.HOSPITAL,
    bookingDate: '',
    address: '',
    houseNo: '',
    subDistrict: '',
    district: '',
    province: 'จันทบุรี', // Default to Chanthaburi
    postalCode: '',
    note: ''
  });

  const [viewDate, setViewDate] = useState(new Date(2026, 2, 1)); 

  const provinces = useMemo(() => Object.keys(THAI_GEO_DATA), []);
  const districts = useMemo(() => formData.province ? Object.keys(THAI_GEO_DATA[formData.province] || {}) : [], [formData.province]);
  const subDistricts = useMemo(() => (formData.province && formData.district) ? THAI_GEO_DATA[formData.province][formData.district] || [] : [], [formData.province, formData.district]);

  const monthsTh = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
    "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
  ];

  const changeMonth = (offset: number) => {
    const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + offset, 1);
    if (newDate >= new Date(2026, 2, 1) && newDate <= new Date(2026, 8, 1)) {
      setViewDate(newDate);
    }
  };

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const isDateSelectable = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    if (holidays.some(h => h.date === dateStr)) return false;
    const day = date.getDay();
    if (formData.serviceType === ServiceType.HOSPITAL) {
      return day === 2 || day === 4; 
    } else {
      return day === 3 || day === 5; 
    }
  };

  const validate = () => {
    if (!formData.bookingDate) return "กรุณาเลือกวันที่ต้องการจอง";
    if (formData.employeeCount > 300) return "ขออภัย ระบบรองรับสูงสุด 300 ท่านต่อคิว";
    if (formData.serviceType === ServiceType.HOSPITAL && formData.employeeCount >= 50) return "บริษัท 50 คนขึ้นไป กรุณาเลือก 'ออกตรวจถึงที่'";
    if (formData.serviceType === ServiceType.ONSITE && formData.employeeCount < 50) return "บริษัทน้อยกว่า 50 คน กรุณาเลือก 'ตรวจที่โรงพยาบาล' หรือ 'ตรวจร่วม'";
    
    // Validate address for all service types
    if (!formData.province || !formData.district || !formData.subDistrict || !formData.houseNo || !formData.postalCode) {
      return "กรุณากรอกข้อมูลที่อยู่และรหัสไปรษณีย์ให้ครบถ้วน";
    }

    if (holidays.some(h => h.date === formData.bookingDate)) return "ขออภัย วันที่เลือกเป็นวันหยุดโรงพยาบาล กรุณาเลือกวันอื่น";
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const error = validate();
    if (error) {
      alert(error);
      return;
    }
    
    const fullAddress = `${formData.houseNo} ต.${formData.subDistrict} อ.${formData.district} จ.${formData.province} ${formData.postalCode}`;

    onSubmit({
      ...formData,
      address: fullAddress
    });
  };

  const inputClasses = "w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all bg-white";
  const selectClasses = "w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all bg-white appearance-none cursor-pointer";
  const labelClasses = "block text-sm font-semibold text-slate-700 mb-1.5 ml-1";

  return (
    <div className="bg-white rounded-3xl shadow-sm border p-6 md:p-10 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-emerald-100 text-emerald-600 rounded-2xl">
          <ClipboardCheck size={28} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">จองคิวตรวจสุขภาพ</h2>
          <p className="text-slate-500">กรอกข้อมูลเพื่อดำเนินการจองคิว</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label className={labelClasses}>ชื่อสถานประกอบการ *</label>
          <div className="relative">
            <Building2 className="absolute left-4 top-3.5 text-slate-400" size={18} />
            <input 
              required
              className={`${inputClasses} pl-12`}
              value={formData.companyName}
              onChange={e => setFormData({...formData, companyName: e.target.value})}
              placeholder="บริษัท / โรงงาน / หน่วยงาน"
            />
          </div>
        </div>

        <div>
          <label className={labelClasses}>ชื่อผู้ติดต่อ *</label>
          <div className="relative">
            <User className="absolute left-4 top-3.5 text-slate-400" size={18} />
            <input 
              required
              className={`${inputClasses} pl-12`}
              value={formData.contactName}
              onChange={e => setFormData({...formData, contactName: e.target.value})}
              placeholder="คุณสมชาย ใจดี"
            />
          </div>
        </div>

        <div>
          <label className={labelClasses}>เบอร์โทรศัพท์ *</label>
          <div className="relative">
            <Phone className="absolute left-4 top-3.5 text-slate-400" size={18} />
            <input 
              required
              type="tel"
              className={`${inputClasses} pl-12`}
              value={formData.phone}
              onChange={e => setFormData({...formData, phone: e.target.value})}
              placeholder="08X-XXXXXXX"
            />
          </div>
        </div>

        <div>
          <label className={labelClasses}>อีเมล *</label>
          <div className="relative">
            <Mail className="absolute left-4 top-3.5 text-slate-400" size={18} />
            <input 
              required
              type="email"
              className={`${inputClasses} pl-12`}
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
              placeholder="example@company.com"
            />
          </div>
        </div>

        <div>
          <label className={labelClasses}>จำนวนพนักงาน (คน) *</label>
          <div className="relative">
            <Users className="absolute left-4 top-3.5 text-slate-400" size={18} />
            <input 
              required
              type="number"
              min="1"
              max="300"
              className={`${inputClasses} pl-12`}
              value={formData.employeeCount || ''}
              onChange={e => setFormData({...formData, employeeCount: parseInt(e.target.value) || 0})}
              placeholder="ระบุจำนวน"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label className={labelClasses}>ประเภทบริการ *</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { id: ServiceType.HOSPITAL, label: '🏥 ตรวจที่รพ.', sub: '< 50 คน (อ./พฤ.)' },
              { id: ServiceType.ONSITE, label: '🚐 ออกตรวจถึงที่', sub: '50-300 คน (พ./ศ.)' },
              { id: ServiceType.PARTNER, label: '👥 ตรวจร่วมบริษัทอื่น', sub: '< 50 คน (พ./ศ.)' },
            ].map(type => (
              <button
                key={type.id}
                type="button"
                onClick={() => setFormData({...formData, serviceType: type.id, bookingDate: ''})}
                className={`p-4 rounded-2xl border-2 transition-all text-left ${
                  formData.serviceType === type.id 
                  ? 'border-emerald-500 bg-emerald-50 shadow-sm' 
                  : 'border-slate-100 hover:border-slate-200'
                }`}
              >
                <div className="font-bold text-slate-800">{type.label}</div>
                <div className="text-xs text-slate-500">{type.sub}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-2 space-y-6">
          <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 space-y-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-2">
              <Home size={18} className="text-emerald-600" /> ข้อมูลที่อยู่สำนักงาน *
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className={labelClasses}>บ้านเลขที่ / ชื่ออาคาร / ซอย / ถนน *</label>
                <input 
                  required
                  className={inputClasses}
                  value={formData.houseNo}
                  onChange={e => setFormData({...formData, houseNo: e.target.value})}
                  placeholder="เลขที่ 123/4 หมู่ 5 ถ.จันทบุรี..."
                />
              </div>
              
              <div>
                <label className={labelClasses}>จังหวัด *</label>
                <div className="relative">
                  <select 
                    required
                    className={selectClasses}
                    value={formData.province}
                    onChange={e => setFormData({...formData, province: e.target.value, district: '', subDistrict: ''})}
                  >
                    <option value="">-- เลือกจังหวัด --</option>
                    {provinces.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <ChevronRight size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 rotate-90" />
                </div>
              </div>

              <div>
                <label className={labelClasses}>อำเภอ *</label>
                <div className="relative">
                  <select 
                    required
                    disabled={!formData.province}
                    className={`${selectClasses} disabled:bg-slate-100 disabled:text-slate-400`}
                    value={formData.district}
                    onChange={e => setFormData({...formData, district: e.target.value, subDistrict: ''})}
                  >
                    <option value="">-- เลือกอำเภอ --</option>
                    {districts.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <ChevronRight size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 rotate-90" />
                </div>
              </div>

              <div>
                <label className={labelClasses}>ตำบล *</label>
                <div className="relative">
                  <select 
                    required
                    disabled={!formData.district}
                    className={`${selectClasses} disabled:bg-slate-100 disabled:text-slate-400`}
                    value={formData.subDistrict}
                    onChange={e => setFormData({...formData, subDistrict: e.target.value})}
                  >
                    <option value="">-- เลือกตำบล --</option>
                    {subDistricts.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <ChevronRight size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 rotate-90" />
                </div>
              </div>

              <div>
                <label className={labelClasses}>รหัสไปรษณีย์ *</label>
                <input 
                  required
                  type="text"
                  maxLength={5}
                  className={inputClasses}
                  value={formData.postalCode}
                  onChange={e => setFormData({...formData, postalCode: e.target.value.replace(/\D/g, '')})}
                  placeholder="เช่น 22000"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-2">
          <label className={labelClasses}>เลือกวันที่จอง * {formData.bookingDate && <span className="text-emerald-600">(เลือกแล้ว: {formData.bookingDate})</span>}</label>
          <div className="bg-slate-50 rounded-2xl border p-4">
            <div className="flex items-center justify-between mb-4 px-2">
               <h4 className="font-bold text-slate-700">{monthsTh[viewDate.getMonth()]} {viewDate.getFullYear() + 543}</h4>
               <div className="flex gap-1">
                 <button type="button" onClick={() => changeMonth(-1)} className="p-1.5 hover:bg-white rounded-lg border bg-white shadow-sm disabled:opacity-30" disabled={viewDate.getMonth() <= 2}>
                   <ChevronLeft size={18} />
                 </button>
                 <button type="button" onClick={() => changeMonth(1)} className="p-1.5 hover:bg-white rounded-lg border bg-white shadow-sm disabled:opacity-30" disabled={viewDate.getMonth() >= 8}>
                   <ChevronRight size={18} />
                 </button>
               </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map(d => (
                <div key={d} className="text-[10px] font-bold text-slate-400 py-1 uppercase">{d}</div>
              ))}
              
              {Array.from({ length: firstDayOfMonth(2026, viewDate.getMonth()) }).map((_, i) => (
                <div key={`empty-${i}`} className="aspect-square"></div>
              ))}

              {Array.from({ length: daysInMonth(2026, viewDate.getMonth()) }).map((_, i) => {
                const day = i + 1;
                const dateObj = new Date(2026, viewDate.getMonth(), day);
                const dateStr = dateObj.toISOString().split('T')[0];
                const holiday = holidays.find(h => h.date === dateStr);
                const selectable = isDateSelectable(dateObj);
                const isSelected = formData.bookingDate === dateStr;
                const bookingsOnDay = bookings.filter(b => b.bookingDate === dateStr).length;

                return (
                  <button
                    key={day}
                    type="button"
                    disabled={!selectable && !holiday}
                    onClick={() => selectable && setFormData({...formData, bookingDate: dateStr})}
                    className={`aspect-square rounded-xl flex flex-col items-center justify-center transition-all relative group ${
                      holiday
                        ? 'bg-rose-50 text-rose-300 cursor-not-allowed border border-rose-100'
                        : !selectable 
                          ? 'text-slate-300 cursor-not-allowed' 
                          : isSelected 
                            ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200 z-10' 
                            : 'bg-white hover:bg-emerald-50 text-slate-700 border border-slate-100 hover:border-emerald-200'
                    }`}
                    title={holiday ? `วันหยุด: ${holiday.name}` : ''}
                  >
                    <span className="text-sm font-bold">{day}</span>
                    {holiday ? (
                      <CalendarOff size={10} className="mt-1" />
                    ) : (
                      selectable && bookingsOnDay > 0 && !isSelected && (
                        <span className="text-[8px] absolute bottom-1 font-bold text-slate-400 group-hover:text-emerald-500">{bookingsOnDay} คิว</span>
                      )
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 ml-1">
            * วันที่จองได้จะเปลี่ยนตามประเภทบริการที่คุณเลือก และงดให้บริการในวันหยุดที่โรงพยาบาลกำหนด
          </p>
        </div>

        <div className="md:col-span-2">
          <label className={labelClasses}>หมายเหตุเพิ่มเติม</label>
          <textarea 
            rows={2}
            className={inputClasses}
            value={formData.note}
            onChange={e => setFormData({...formData, note: e.target.value})}
            placeholder="ข้อมูลอื่นๆ ที่ต้องการแจ้งเจ้าหน้าที่"
          />
        </div>

        <div className="md:col-span-2 pt-4">
          <button 
            type="submit"
            className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-200 hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            ยืนยันการส่งข้อมูลจองคิว
          </button>
        </div>
      </form>
    </div>
  );
};

export default BookingTab;
