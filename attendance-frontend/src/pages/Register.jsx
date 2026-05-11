import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/axios';
import logoLtd from '../assets/LOGO TD.png'; 

const FIELDS = [
  { name: 'name',                  placeholder: 'Nama Lengkap', type: 'text',     icon: '👤', id: 'reg-name' },
  { name: 'assistant_id',          placeholder: 'NPM',          type: 'text',     icon: '🎓', id: 'reg-aid' }, // Placeholder diganti NPM
  { name: 'email',                 placeholder: 'nama@email.com',type: 'email',    icon: '📧', id: 'reg-email' },
  { name: 'password',              placeholder: 'Password',     type: 'password', icon: '🔒', id: 'reg-pass' },
  { name: 'password_confirmation', placeholder: 'Konfirmasi Password', type: 'password', icon: '🔑', id: 'reg-conf' },
];

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({
    name: '', assistant_id: '', email: '', password: '', password_confirmation: '',
  });
  const [error, setError]     = useState('');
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
      await api.post('/auth/register', form);
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      const errors = err.response?.data?.errors;
      setError(errors ? Object.values(errors).flat().join('\n') : (err.response?.data?.message || 'Registrasi gagal.'));
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    page: {
      minHeight: '100vh', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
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
      border: `1px solid ${theme.border}`, borderRadius: 28, padding: '40px 36px',
      width: '100%', maxWidth: 440, boxShadow: '0 24px 64px rgba(0,0,0,0.05)',
      position: 'relative', zIndex: 1, textAlign: 'center',
    },
    logoWrap: { display: 'flex', justifyContent: 'center', marginBottom: 20 },
    logoIcon: {
      width: 64, height: 64, borderRadius: 18, background: '#fff',
      display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(0,0,0,0.06)',
    },
    title: { fontSize: 26, fontWeight: 800, color: theme.text, marginBottom: 6 },
    subtitle: { fontSize: 13, color: theme.subText, marginBottom: 28, fontWeight: 500 },
    form: { display: 'flex', flexDirection: 'column', gap: 12 },
    inputWrap: {
      display: 'flex', alignItems: 'center', background: isDarkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)',
      border: `1px solid ${theme.border}`, borderRadius: 12, padding: '0 14px',
    },
    input: { flex: 1, background: 'transparent', border: 'none', outline: 'none', color: theme.text, fontSize: 14, padding: '12px 0' },
    btn: {
      width: '100%', background: theme.btn, color: '#fff', border: 'none', borderRadius: 12,
      padding: '14px', fontSize: 15, fontWeight: 700, marginTop: 6, cursor: 'pointer',
      boxShadow: '0 10px 25px rgba(0,0,128,0.2)',
    },
    toggle: {
      position: 'absolute', top: '30px', right: '30px', padding: '10px 20px',
      borderRadius: '50px', background: theme.card, color: theme.text,
      border: `1px solid ${theme.border}`, cursor: 'pointer', zIndex: 10, fontSize: '12px'
    },
    footer: { marginTop: 22, textAlign: 'center', fontSize: 13, color: theme.subText },
  };

  return (
    <div style={styles.page}>
      <div style={styles.overlay} />
      <button style={styles.toggle} onClick={() => setIsDarkMode(!isDarkMode)}>
        {isDarkMode ? '☀️ Mode Terang' : '🌙 Mode Gelap'}
      </button>
      <div style={styles.card}>
        <div style={styles.logoWrap}>
          <div style={styles.logoIcon}><img src={logoLtd} alt="LTD" style={{ width: '70%', height: '70%', objectFit: 'contain' }} /></div>
        </div>
        <h1 style={styles.title}>Buat Akun</h1>
        <p style={styles.subtitle}>Daftar sebagai asisten lab</p>
        {error && <div style={{ color: '#ef4444', fontSize: '12px', marginBottom: '10px' }}>⚠️ {error}</div>}
        <form onSubmit={handleSubmit} style={styles.form}>
          {FIELDS.map((f) => (
            <div key={f.name} style={styles.inputWrap}>
              <span style={{marginRight: 10}}>{f.icon}</span>
              <input name={f.name} type={f.type} placeholder={f.placeholder} value={form[f.name]} onChange={handleChange} style={styles.input} required />
            </div>
          ))}
          <button type="submit" disabled={loading} style={styles.btn}>{loading ? 'Mendaftar...' : 'Daftar Sekarang →'}</button>
        </form>
        <p style={styles.footer}>
          Sudah punya akun? <Link to="/login" style={{ color: '#000080', fontWeight: 600, textDecoration: 'none' }}>Masuk</Link>
        </p>
      </div>
    </div>
  );
}