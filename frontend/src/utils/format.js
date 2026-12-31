export function formatINR(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysISO(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function calcDays(startDate, endDate) {
  if (!startDate || !endDate) return 1;
  const s = new Date(`${startDate}T00:00:00`);
  const e = new Date(`${endDate}T00:00:00`);
  const diff = Math.floor((e - s) / (1000 * 60 * 60 * 24)) + 1;
  return diff > 0 ? diff : 0;
}

export const COMPANY = {
  name: 'SHIPMAN TOURISM',
  location: 'Sempatti Bus Stand, Dindigul, Tamil Nadu',
  phones: ['8608898610', '9840775651'],
  mapsUrl: 'https://maps.app.goo.gl/yNBJAsVANm22QScE6',
  shopTimings: '6:00 AM to 8:00 PM',
  pickupMorning: '6:00 AM to 9:00 AM',
  pickupEvening: '6:00 PM to 8:00 PM',
  email: 'booking@shipmantourism.com',
};
