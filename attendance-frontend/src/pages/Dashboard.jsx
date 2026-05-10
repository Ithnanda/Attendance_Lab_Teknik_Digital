import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/axios';
import CameraCapture from '../components/CameraCapture';

function formatTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function AttendanceCard({ title, icon, accentColor, time, photoUrl, isDone, doneLabel, emptyLabel, onAction, actionLabel, disabled }) {
  return (
    <div style={{ ...cS.card }}>
      <div style={cS.cardHeader}>
        <span style={{ fontSize: 20 }}>{icon}</span>
        <span style={cS.cardTitle}>{title}</span>
      </div>
      {isDone ? (
        <>
          <div style={{ ...cS.timeBox, borderColor: accentColor + '50' }}>
            <span style={{ ...cS.timeValue, color: accentColor }}>{time}</span>
          </div>
          {photoUrl && <img src={photoUrl} alt="foto absen" style={cS.photo} />}
          <span style={{ ...cS.badge, background: accentColor + '22', color: accentColor }}>
            ✓ {doneLabel}
          </span>
        </>
      ) : (
        <>
          <p style={cS.emptyText}>{emptyLabel}</p>
          <button
            onClick={onAction}
            disabled={disabled}
            style={{
              ...cS.btn,
              background: `linear-gradient(135deg, ${accentColor}dd, ${accentColor}99)`,
              opacity: disabled ? 0.4 : 1,
              cursor: disabled ? 'not-allowed' : 'pointer',
              boxShadow: disabled ? 'none' : `0 4px 16px ${accentColor}44`,
            }}
          >
            {actionLabel}
          </button>
        </>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user, logout }            = useAuth();
  const [attendance, setAttendance] = useState(null);
  const [loading, setLoading]       = useState(true);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraMode, setCameraMode] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage]       = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => { fetchTodayStatus(); }, []);

  const fetchTodayStatus = async () => {
    try {
      const { data } = await api.get('/attendance/today');
      setAttendance(data.attendance);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleOpenCamera = (mode) => {
    setMessage(null); setCameraMode(mode); setShowCamera(true);
  };

  const handlePhotoCapture = async (base64Photo) => {
    setShowCamera(false); setSubmitting(true); setMessage(null);
    try {
      const endpoint = cameraMode === 'check_in' ? '/attendance/check-in' : '/attendance/check-out';
      const { data } = await api.post(endpoint, { photo: base64Photo });
      setAttendance(data.attendance);
      setMessage({ type: 'success', text: data.message });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Terjadi kesalahan.' });
    } finally { setSubmitting(false); }
  };

  const hour         = currentTime.getHours();
  const isWorkHour   = hour >= 7 && hour < 17;
  const hasCheckedIn = !!attendance?.check_in_time;
  const hasCheckedOut= !!attendance?.check_out_time;

  const timeStr = currentTime.toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit', second:'2-digit' });
  const dateStr = currentTime.toLocaleDateString('id-ID', { weekday:'long', year:'numeric', month:'long', day:'numeric' });

  if (loading) return (
    <div style={S.fullCenter}>
      <div style={S.loadSpinner} />
      <p style={{ color:'#606080', marginTop:16, fontSize:14 }}>Memuat data absensi...</p>
    </div>
  );

  return (
    <div style={S.page}>
      <div style={S.orb1} /><div style={S.orb2} />
      <div style={S.container}>

        {/* Header */}
        <header style={S.header} className="animate-float-up">
          <div style={S.headerLeft}>
            <div style={S.avatar}>{user?.name?.charAt(0).toUpperCase() ?? 'A'}</div>
            <div>
              <h1 style={S.greeting}>Halo, {user?.name} 👋</h1>
              <p style={S.subGreeting}>
                <span style={S.idBadge}>#{user?.assistant_id}</span>
              </p>
            </div>
          </div>
          <button id="btn-logout" onClick={logout} style={S.btnLogout}>Keluar</button>
        </header>

        {/* Clock */}
        <div style={S.clockCard} className="animate-float-up">
          <div style={S.clockInner}>
            <div style={S.clockTime}>{timeStr}</div>
            <div style={S.clockDate}>{dateStr}</div>
            {!isWorkHour && (
              <div style={S.warningPill}>⏰ Absen masuk tersedia pukul 07:00 – 17:00</div>
            )}
          </div>
          <div style={S.clockRing} />
        </div>

        {/* Alert */}
        {message && (
          <div className="animate-fade-in" style={{
            ...S.alertBox,
            background: message.type==='success' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
            borderColor: message.type==='success' ? 'rgba(16,185,129,0.3)'  : 'rgba(239,68,68,0.3)',
            color:       message.type==='success' ? '#34d399'                : '#fca5a5',
          }}>
            {message.type==='success' ? '✅' : '❌'} {message.text}
          </div>
        )}

        {/* Cards */}
        <div style={S.grid}>
          <AttendanceCard
            title="Absen Masuk" icon="🟢" accentColor="#4f7ef8"
            time={formatTime(attendance?.check_in_time)}
            photoUrl={attendance?.check_in_photo_url}
            isDone={hasCheckedIn} doneLabel="Sudah absen masuk"
            emptyLabel={isWorkHour ? 'Belum absen masuk' : 'Di luar jam absen'}
            onAction={() => handleOpenCamera('check_in')}
            actionLabel={submitting && cameraMode==='check_in' ? 'Menyimpan...' : '📷 Absen Masuk'}
            disabled={submitting || !isWorkHour || hasCheckedIn}
          />
          <AttendanceCard
            title="Absen Keluar" icon="🔴" accentColor="#10b981"
            time={formatTime(attendance?.check_out_time)}
            photoUrl={attendance?.check_out_photo_url}
            isDone={hasCheckedOut} doneLabel="Sudah absen keluar"
            emptyLabel={hasCheckedIn ? 'Belum absen keluar' : 'Absen masuk dulu'}
            onAction={() => handleOpenCamera('check_out')}
            actionLabel={submitting && cameraMode==='check_out' ? 'Menyimpan...' : '📷 Absen Keluar'}
            disabled={submitting || !hasCheckedIn || hasCheckedOut}
          />
        </div>

        {/* Duration */}
        {attendance?.duration_minutes != null && (
          <div style={S.durationCard} className="animate-fade-in">
            <div style={S.durationLeft}>
              <span style={{ fontSize:32 }}>⏱️</span>
              <div>
                <div style={S.durationLabel}>Total Kehadiran Hari Ini</div>
                <div style={S.durationValue}>{attendance.formatted_duration}</div>
              </div>
            </div>
            <div style={S.durationTrack}>
              <div style={{ ...S.durationFill, width:`${Math.min((attendance.duration_minutes/600)*100,100)}%` }} />
            </div>
          </div>
        )}

        <p style={S.resetNote}>🔄 Data absensi direset otomatis setiap hari. Jika lupa absen keluar, hanya absen masuk yang tercatat.</p>
      </div>

      {showCamera && (
        <CameraCapture
          onCapture={handlePhotoCapture}
          onClose={() => setShowCamera(false)}
          buttonLabel={cameraMode==='check_in' ? '📸 Foto Absen Masuk' : '📸 Foto Absen Keluar'}
        />
      )}
    </div>
  );
}

const S = {
  page:         { minHeight:'100vh', position:'relative', overflow:'hidden' },
  orb1:         { position:'fixed', top:'-15vh', left:'-15vw', width:'60vw', height:'60vw', borderRadius:'50%', background:'radial-gradient(circle, rgba(79,126,248,0.1) 0%, transparent 70%)', pointerEvents:'none', zIndex:0 },
  orb2:         { position:'fixed', bottom:'-15vh', right:'-15vw', width:'60vw', height:'60vw', borderRadius:'50%', background:'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)', pointerEvents:'none', zIndex:0 },
  container:    { maxWidth:700, margin:'0 auto', padding:'28px 20px 60px', position:'relative', zIndex:1 },
  fullCenter:   { display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'100vh' },
  loadSpinner:  { width:44, height:44, borderRadius:'50%', border:'3px solid rgba(79,126,248,0.2)', borderTopColor:'#4f7ef8', animation:'spin 0.8s linear infinite' },
  header:       { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 },
  headerLeft:   { display:'flex', alignItems:'center', gap:14 },
  avatar:       { width:50, height:50, borderRadius:14, background:'linear-gradient(135deg,#4f7ef8,#8b5cf6)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, fontWeight:800, color:'#fff', boxShadow:'0 4px 16px rgba(79,126,248,0.35)', flexShrink:0 },
  greeting:     { margin:0, fontSize:20, fontWeight:800, color:'#f0f0ff' },
  subGreeting:  { margin:'4px 0 0', display:'flex', alignItems:'center', gap:8 },
  idBadge:      { background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:6, padding:'2px 8px', fontSize:12, color:'#a0a0c0', fontFamily:'monospace' },
  btnLogout:    { background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, padding:'8px 16px', color:'#a0a0c0', fontSize:13, fontWeight:600 },
  clockCard:    { background:'linear-gradient(135deg,#1a2a6c 0%,#4f7ef8 50%,#8b5cf6 100%)', borderRadius:24, padding:'32px 28px', marginBottom:20, textAlign:'center', boxShadow:'0 12px 48px rgba(79,126,248,0.3)', position:'relative', overflow:'hidden' },
  clockInner:   { position:'relative', zIndex:1 },
  clockTime:    { fontSize:54, fontWeight:900, color:'#fff', letterSpacing:2, lineHeight:1, textShadow:'0 2px 20px rgba(0,0,0,0.3)' },
  clockDate:    { fontSize:14, color:'rgba(255,255,255,0.75)', marginTop:8, fontWeight:500 },
  warningPill:  { display:'inline-block', background:'rgba(245,158,11,0.25)', border:'1px solid rgba(245,158,11,0.4)', color:'#fbbf24', borderRadius:20, padding:'6px 16px', fontSize:13, fontWeight:600, marginTop:12 },
  clockRing:    { position:'absolute', top:-60, right:-60, width:220, height:220, borderRadius:'50%', border:'40px solid rgba(255,255,255,0.05)', pointerEvents:'none' },
  alertBox:     { border:'1px solid', borderRadius:12, padding:'13px 18px', fontSize:14, fontWeight:600, marginBottom:20, display:'flex', alignItems:'center', gap:8 },
  grid:         { display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))', gap:16, marginBottom:16 },
  durationCard: { background:'rgba(16,185,129,0.08)', border:'1px solid rgba(16,185,129,0.2)', borderRadius:20, padding:'20px 24px', marginBottom:12 },
  durationLeft: { display:'flex', alignItems:'center', gap:16, marginBottom:14 },
  durationLabel:{ fontSize:13, color:'#a0a0c0', fontWeight:500, marginBottom:4 },
  durationValue:{ fontSize:28, fontWeight:800, color:'#34d399' },
  durationTrack:{ height:6, background:'rgba(255,255,255,0.06)', borderRadius:3, overflow:'hidden' },
  durationFill: { height:'100%', background:'linear-gradient(90deg,#10b981,#34d399)', borderRadius:3, transition:'width 1s ease' },
  resetNote:    { fontSize:12, color:'#404060', textAlign:'center', marginTop:20, lineHeight:1.6 },
};

const cS = {
  card:       { background:'rgba(255,255,255,0.04)', backdropFilter:'blur(16px)', WebkitBackdropFilter:'blur(16px)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:20, padding:20, display:'flex', flexDirection:'column', gap:12 },
  cardHeader: { display:'flex', alignItems:'center', gap:8 },
  cardTitle:  { fontSize:14, fontWeight:700, color:'#a0a0c0' },
  timeBox:    { background:'rgba(255,255,255,0.04)', border:'1px solid', borderRadius:12, padding:'10px 16px', textAlign:'center' },
  timeValue:  { fontSize:30, fontWeight:900, letterSpacing:1 },
  photo:      { width:'100%', borderRadius:10, objectFit:'cover', maxHeight:90 },
  badge:      { display:'inline-block', borderRadius:20, padding:'4px 12px', fontSize:12, fontWeight:700, textAlign:'center' },
  emptyText:  { fontSize:13, color:'#606080', textAlign:'center', margin:'4px 0' },
  btn:        { width:'100%', color:'#fff', border:'none', borderRadius:12, padding:12, fontWeight:700, fontSize:14, fontFamily:'inherit', transition:'all 0.2s' },
};