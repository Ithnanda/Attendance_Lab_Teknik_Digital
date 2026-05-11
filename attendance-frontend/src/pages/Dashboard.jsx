import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/axios';
import CameraCapture from '../components/CameraCapture';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [attendance, setAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraMode, setCameraMode] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [runningDuration, setRunningDuration] = useState('0j 0m 0s');
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // LOGIKA REAL-TIME TOTAL JAM
  useEffect(() => {
    if (attendance?.check_in_time) {
      const interval = setInterval(() => {
        const start = new Date(attendance.check_in_time);
        const currentNow = new Date();
        const endSession = new Date();
        endSession.setHours(18, 0, 0, 0);

        if (!attendance.check_out_time && currentNow > endSession) {
          setRunningDuration('Hanya Hadir');
          clearInterval(interval);
          return;
        }
        
        const now = attendance.check_out_time ? new Date(attendance.check_out_time) : currentNow;
        const diffMs = now - start;
        const hrs = Math.floor(diffMs / 3600000);
        const mins = Math.floor((diffMs % 3600000) / 60000);
        const secs = Math.floor((diffMs % 60000) / 1000);
        setRunningDuration(`${hrs}j ${mins}m ${secs}s`);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setRunningDuration('0j 0m 0s');
    }
  }, [attendance]);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const { data } = await api.get('/attendance/today');
        setAttendance(data.attendance);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchStatus();
  }, []);

  const handleOpenCamera = (mode) => { setCameraMode(mode); setShowCamera(true); };

  const handlePhotoCapture = async (base64Photo) => {
    setShowCamera(false); 
    setSubmitting(true);
    
    let latitude = null;
    let longitude = null;
    
    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        });
      });
      latitude = position.coords.latitude;
      longitude = position.coords.longitude;
    } catch (err) {
      console.warn('Gagal mendapatkan lokasi. Melanjutkan tanpa geolokasi.', err);
    }

    try {
      const endpoint = cameraMode === 'check_in' ? '/attendance/check-in' : '/attendance/check-out';
      const { data } = await api.post(endpoint, { 
        photo: base64Photo,
        latitude,
        longitude
      });
      setAttendance(data.attendance);
    } catch (err) { 
      alert(err.response?.data?.message || 'Gagal memproses absensi.'); 
    }
    finally { setSubmitting(false); }
  };

  const startTime = new Date().setHours(7, 30, 0);
  const endTime = new Date().setHours(18, 0, 0);
  const isWorkHour = currentTime >= startTime && currentTime <= endTime;

  const theme = {
    bg: isDarkMode ? '#0f172a' : '#f1f5f9',
    card: isDarkMode ? 'rgba(30, 41, 59, 0.7)' : 'rgba(255, 255, 255, 0.3)',
    text: isDarkMode ? '#f1f5f9' : '#000080',
    subText: isDarkMode ? '#94a3b8' : '#64748b',
    border: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 128, 0.12)',
  };

  const cardStyle = {
    background: theme.card,
    backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
    borderRadius: '35px', padding: '25px', border: `1px solid ${theme.border}`,
    boxShadow: '0 15px 35px rgba(0,0,0,0.03)', textAlign: 'center',
    display: 'flex', flexDirection: 'column', gap: '15px', position: 'relative', zIndex: 2,
    transition: '0.3s'
  };

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f8fafc' }}>
       <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid rgba(0,0,128,0.1)', borderTopColor: '#000080', animation: 'spin 0.8s linear infinite' }} />
       <p style={{marginTop: 15, fontWeight: 'bold', color: '#000080'}}>Memuat data LTD...</p>
       <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', width: '100%', padding: '40px 20px', background: theme.bg, fontFamily: "'Poppins', sans-serif", position: 'relative', overflowX: 'hidden', transition: '0.5s' }}>
      
      {/* Watermark Logo */}
      <img src="/watermark.png" alt="Watermark" style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '550px', opacity: isDarkMode ? 0.04 : 0.07, zIndex: 0, pointerEvents: 'none' }} />

      <div style={{ maxWidth: '1000px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        
        {/* Header */}
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{ width: '55px', height: '55px', borderRadius: '18px', background: '#fff', padding: '10px', boxShadow: '0 8px 20px rgba(0,0,0,0.05)', display: 'flex' }}>
              <img src="/watermark.png" alt="LTD" style={{ width: '100%', objectFit: 'contain' }} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '900', color: theme.text }}>Halo, {user?.name} 👋</h2>
              <p style={{ margin: 0, fontSize: '12px', color: theme.subText, fontWeight: '600' }}>NPM: {user?.assistant_id}</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => setIsDarkMode(!isDarkMode)} style={{ border:'none', background: isDarkMode ? '#1e293b' : '#fff', padding:'10px', borderRadius:'12px', cursor:'pointer', boxShadow:'0 4px 10px rgba(0,0,0,0.05)', color: isDarkMode ? '#fff' : '#000' }}>
              {isDarkMode ? '☀️' : '🌙'}
            </button>
            <button onClick={logout} style={{ background: '#ef444415', color: '#ef4444', border: 'none', padding: '10px 20px', borderRadius: '12px', fontWeight: '800', cursor: 'pointer' }}>Keluar</button>
          </div>
        </header>

        {/* Clock Section (Tanpa Card) */}
        <div style={{ textAlign: 'center', marginBottom: '50px', marginTop: '20px' }}>
          <div style={{ 
            fontSize: '72px', fontWeight: '900', color: theme.text, 
            letterSpacing: '-2px', lineHeight: 1 
          }}>
            {currentTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <div style={{ 
            fontSize: '16px', fontWeight: '600', color: theme.subText, 
            marginTop: '10px', textTransform: 'uppercase', letterSpacing: '1px' 
          }}>
            {currentTime.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
          {!isWorkHour && (
            <div style={{ 
              display: 'inline-block', background: isDarkMode ? 'rgba(239, 68, 68, 0.1)' : 'rgba(0, 0, 128, 0.05)', 
              color: isDarkMode ? '#fca5a5' : '#000080', padding: '6px 20px', borderRadius: '50px', 
              fontSize: '12px', fontWeight: '700', marginTop: '20px', border: `1px solid ${theme.border}`
            }}>
              ⏰ SESI ABSEN: 07:30 – 18:00 WIB
            </div>
          )}
        </div>

        {/* Grid 3 Card */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          {/* Card Absen Masuk */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}><span style={{ fontSize: '20px' }}>🟢</span><span style={{ fontWeight: '800', color: theme.text, fontSize: '15px' }}>Absen Masuk</span></div>
            {attendance?.check_in_time ? (
              <>
                <div style={{ background: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.4)', borderRadius: '20px', padding: '12px', border: `1px solid ${theme.text}33` }}><span style={{ fontSize: '28px', fontWeight: '900', color: theme.text }}>{new Date(attendance.check_in_time).toLocaleTimeString('id-ID', {hour:'2-digit', minute:'2-digit'})}</span></div>
                {attendance.check_in_photo_url && <img src={attendance.check_in_photo_url} alt="C-In" style={{ width: '100%', borderRadius: '18px', objectFit: 'cover', maxHeight: '120px' }} />}
                <div style={{ color: theme.text, fontWeight: '800', fontSize: '12px', background: isDarkMode ? 'rgba(255,255,255,0.1)' : '#00008015', padding: '6px', borderRadius: '10px' }}>✓ Kehadiran Tercatat</div>
              </>
            ) : (
              <>
                <p style={{ fontSize: '13px', color: theme.subText, minHeight: '40px' }}>{isWorkHour ? 'Silakan ambil foto untuk absen masuk' : 'Sesi absen tersedia pukul 07:30 - 18:00'}</p>
                <button onClick={() => handleOpenCamera('check_in')} disabled={submitting || !isWorkHour} style={{ width: '100%', background: '#000080', color: 'white', border: 'none', padding: '14px', borderRadius: '15px', fontWeight: '800', opacity: (submitting || !isWorkHour) ? 0.4 : 1 }}>📸 Absen Masuk</button>
              </>
            )}
          </div>

          {/* Card Absen Keluar */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}><span style={{ fontSize: '20px' }}>🔴</span><span style={{ fontWeight: '800', color: '#10b981', fontSize: '15px' }}>Absen Keluar</span></div>
            {attendance?.check_out_time ? (
              <>
                <div style={{ background: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.4)', borderRadius: '20px', padding: '12px', border: `1px solid #10b98133` }}><span style={{ fontSize: '28px', fontWeight: '900', color: '#10b981' }}>{new Date(attendance.check_out_time).toLocaleTimeString('id-ID', {hour:'2-digit', minute:'2-digit'})}</span></div>
                {attendance.check_out_photo_url && <img src={attendance.check_out_photo_url} alt="C-Out" style={{ width: '100%', borderRadius: '18px', objectFit: 'cover', maxHeight: '120px' }} />}
                <div style={{ color: '#10b981', fontWeight: '800', fontSize: '12px', background: '#10b98115', padding: '6px', borderRadius: '10px' }}>✓ Sesi Selesai</div>
              </>
            ) : (
              <>
                <p style={{ fontSize: '13px', color: theme.subText, minHeight: '40px' }}>{attendance?.check_in_time ? 'Jangan lupa absen keluar sebelum pulang' : 'Absen masuk dahulu'}</p>
                <button onClick={() => handleOpenCamera('check_out')} disabled={submitting || !attendance?.check_in_time} style={{ width: '100%', background: '#10b981', color: 'white', border: 'none', padding: '14px', borderRadius: '15px', fontWeight: '800', opacity: (submitting || !attendance?.check_in_time) ? 0.4 : 1 }}>📸 Absen Keluar</button>
              </>
            )}
          </div>

          {/* Card Total Jam */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}><span style={{ fontSize: '20px' }}>⏱️</span><span style={{ fontWeight: '800', color: theme.text, fontSize: '15px' }}>Total Jam</span></div>
            <div style={{ padding: '20px 0' }}>
              <div style={{ fontSize: '32px', fontWeight: '900', color: theme.text }}>{runningDuration}</div>
              <p style={{ fontSize: '12px', color: theme.subText, marginTop: '10px' }}>Durasi bertugas hari ini</p>
            </div>
          </div>
        </div>

        {/* Catatan Sistem */}
        <div style={{ marginTop: '40px', padding: '20px', borderRadius: '25px', background: isDarkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,128,0.03)', border: isDarkMode ? '1px dashed rgba(255,255,255,0.2)' : '1px dashed rgba(0,0,128,0.2)' }}>
          <p style={{ margin: '0 0 10px 0', fontSize: '14px', fontWeight: '700', color: theme.text }}>Catatan Sistem:</p>
          <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '12px', color: theme.subText, lineHeight: '1.8' }}>
            <li>Sesi absen: 07:30 – 18:00 WIB.</li>
            <li>Total jam dihitung real-time setelah absen masuk dan berhenti saat absen keluar.</li>
            <li>Lewat pukul 18:00 tanpa absen keluar, sistem hanya mencatat status "Hadir" tanpa durasi.</li>
            <li>Data absensi direset otomatis setiap hari pukul 00:00 WIB.</li>
          </ul>
        </div>
      </div>

      {showCamera && <CameraCapture onCapture={handlePhotoCapture} onClose={() => setShowCamera(false)} />}
    </div>
  );
}