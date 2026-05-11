import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import logoLtd from '../assets/LOGO TD.png'; 

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  
  // State dikembalikan ke email
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false); 

  const theme = {
    card: isDarkMode ? 'rgba(5, 5, 20, 0.35)' : 'rgba(255, 255, 255, 0.3)',
    border: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.45)',
    text: isDarkMode ? '#f1f5f9' : '#0f172a',
    subText: isDarkMode ? '#94a3b8' : '#4b5563',
    btn: '#000080', 
  };

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      // Mengirim email dan password ke fungsi login
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login gagal. Periksa Email dan Password.');
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    page: {
      minHeight: '100vh', width: '100vw', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px', position: 'relative', overflow: 'hidden',
      background: 'url("/background.png") no-repeat center center fixed', 
      backgroundSize: 'cover', fontFamily: "'Poppins', sans-serif", transition: 'all 0.5s ease',
    },
    overlay: {
        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
        backgroundColor: isDarkMode ? 'rgba(0, 0, 0, 0.6)' : 'rgba(255, 255, 255, 0.45)', 
        zIndex: 0,
    },
    card: {
      background: theme.card, backdropFilter: 'blur(25px)', WebkitBackdropFilter: 'blur(25px)',
      border: `1px solid ${theme.border}`, borderRadius: '45px', padding: '55px 45px',
      width: '100%', maxWidth: '420px', boxShadow: '0 20px 50px rgba(0, 0, 0, 0.05)',
      position: 'relative', zIndex: 1, textAlign: 'center',
    },
    logoWrap: {
      width: '80px', height: '80px', background: '#fff', borderRadius: '24px',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      margin: '0 auto 25px', boxShadow: '0 8px 20px rgba(0,0,0,0.06)',
    },
    title: { fontSize: '32px', fontWeight: '900', color: theme.text, marginBottom: '8px', letterSpacing: '-1px' },
    subtitle: { fontSize: '14px', color: theme.subText, marginBottom: '45px', fontWeight: '500' },
    form: { display: 'flex', flexDirection: 'column', gap: '20px' },
    inputWrap: {
      display: 'flex', alignItems: 'center', background: isDarkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)',
      border: `1px solid ${theme.border}`, borderRadius: '18px', padding: '0 18px',
    },
    input: { flex: 1, background: 'transparent', border: 'none', outline: 'none', color: theme.text, fontSize: '15px', padding: '16px 0' },
    btn: {
      width: '100%', background: theme.btn, color: '#fff', border: 'none', borderRadius: '18px',
      padding: '18px', fontSize: '16px', fontWeight: '800', cursor: 'pointer', marginTop: '10px',
      boxShadow: '0 10px 25px rgba(0,0,128,0.25)', transition: '0.3s',
    },
    toggle: {
      position: 'absolute', top: '30px', right: '30px', padding: '12px 24px',
      borderRadius: '50px', background: theme.card, color: theme.text,
      border: `1px solid ${theme.border}`, cursor: 'pointer', zIndex: 10, fontWeight: '600',
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.overlay} />
      <button style={styles.toggle} onClick={() => setIsDarkMode(!isDarkMode)}>
        {isDarkMode ? '☀️ Mode Terang' : '🌙 Mode Gelap'}
      </button>
      <div style={styles.card}>
        <div style={styles.logoWrap}><img src={logoLtd} alt="Logo" style={{ width: '70%', height: '70%', objectFit: 'contain' }} /></div>
        <h1 style={styles.title}>Selamat Datang</h1>
        <p style={styles.subtitle}>Sistem Absensi Asisten Laboratorium Teknik Digital</p>
        {error && <div style={{ color: '#fca5a5', fontSize: '13px', marginBottom: '20px' }}>⚠️ {error}</div>}
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputWrap}>
            <span style={{marginRight: '12px'}}>📧</span>
            {/* name di input disamakan dengan key di state */}
            <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} style={styles.input} required />
          </div>
          <div style={styles.inputWrap}>
            <span style={{marginRight: '12px'}}>🔒</span>
            <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} style={styles.input} required />
          </div>
          <button type="submit" disabled={loading} style={styles.btn}>{loading ? 'Processing...' : 'Masuk →'}</button>
        </form>
        <p style={{ marginTop: '35px', fontSize: '14px', color: theme.subText }}>
          Belum punya akun? <Link to="/register" style={{ color: '#000080', fontWeight: '800', textDecoration: 'none' }}>Daftar sekarang</Link>
        </p>
      </div>
    </div>
  );
}