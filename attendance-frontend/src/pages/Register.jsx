import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../lib/axios';

const FIELDS = [
  { name: 'name',                  placeholder: 'Nama Lengkap',         type: 'text',     icon: '👤', id: 'reg-name' },
  { name: 'assistant_id',          placeholder: 'ID Asisten (NIM/Kode)', type: 'text',     icon: '🎓', id: 'reg-aid' },
  { name: 'email',                 placeholder: 'nama@email.com',        type: 'email',    icon: '📧', id: 'reg-email' },
  { name: 'password',              placeholder: '••••••••',              type: 'password', icon: '🔒', id: 'reg-pass' },
  { name: 'password_confirmation', placeholder: '••••••••',              type: 'password', icon: '🔑', id: 'reg-conf' },
];

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', assistant_id: '', email: '', password: '', password_confirmation: '',
  });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/register', form);
      localStorage.setItem('token', data.token);
      navigate('/');
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) {
        setError(Object.values(errors).flat().join('\n'));
      } else {
        setError(err.response?.data?.message || 'Registrasi gagal.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.orb1} />
      <div style={styles.orb2} />

      <div style={styles.card} className="animate-fade-scale">
        {/* Logo */}
        <div style={styles.logoWrap}>
          <div style={styles.logoIcon}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <path d="M10 16h12M16 10v12" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
          </div>
        </div>

        <h1 style={styles.title}>Buat Akun</h1>
        <p style={styles.subtitle}>Daftar sebagai asisten lab</p>

        {error && (
          <div style={styles.errorBox} className="animate-fade-in">
            <span>⚠️</span>
            <pre style={styles.errorPre}>{error}</pre>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          {FIELDS.map((f) => (
            <div key={f.name} style={styles.fieldGroup}>
              <div style={styles.inputWrap}>
                <span style={styles.inputIcon}>{f.icon}</span>
                <input
                  id={f.id}
                  name={f.name}
                  type={f.type}
                  placeholder={f.placeholder}
                  value={form[f.name]}
                  onChange={handleChange}
                  style={styles.input}
                  required
                />
              </div>
            </div>
          ))}

          <button
            id="reg-submit"
            type="submit"
            disabled={loading}
            style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}
          >
            {loading ? (
              <span style={styles.btnLoading}>
                <span style={styles.btnSpinner} />
                Mendaftar...
              </span>
            ) : (
              'Daftar Sekarang →'
            )}
          </button>
        </form>

        <p style={styles.footer}>
          Sudah punya akun?{' '}
          <Link to="/login" style={styles.link}>Masuk</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    position: 'relative',
    overflow: 'hidden',
  },
  orb1: {
    position: 'fixed', top: '-20vh', right: '-20vw',
    width: '70vw', height: '70vw', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  orb2: {
    position: 'fixed', bottom: '-20vh', left: '-20vw',
    width: '70vw', height: '70vw', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(79,126,248,0.12) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  card: {
    background: 'rgba(255,255,255,0.04)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    border: '1px solid rgba(255,255,255,0.09)',
    borderRadius: 28,
    padding: '40px 36px',
    width: '100%',
    maxWidth: 440,
    boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
    position: 'relative',
    zIndex: 1,
  },
  logoWrap: { display: 'flex', justifyContent: 'center', marginBottom: 20 },
  logoIcon: {
    width: 60, height: 60, borderRadius: 16,
    background: 'linear-gradient(135deg, #8b5cf6, #4f7ef8)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 8px 32px rgba(139,92,246,0.35)',
  },
  title:    { fontSize: 26, fontWeight: 800, textAlign: 'center', color: '#f0f0ff', marginBottom: 6 },
  subtitle: { fontSize: 13, textAlign: 'center', color: '#606080', marginBottom: 28, fontWeight: 500 },
  errorBox: {
    background: 'rgba(239,68,68,0.12)',
    border: '1px solid rgba(239,68,68,0.3)',
    borderRadius: 10, padding: '12px 16px', marginBottom: 16,
    fontSize: 13, color: '#fca5a5',
    display: 'flex', alignItems: 'flex-start', gap: 8,
  },
  errorPre:   { whiteSpace: 'pre-wrap', fontFamily: 'inherit', margin: 0 },
  form:       { display: 'flex', flexDirection: 'column', gap: 12 },
  fieldGroup: {},
  inputWrap: {
    display: 'flex', alignItems: 'center',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 12, padding: '0 14px',
  },
  inputIcon: { fontSize: 15, marginRight: 10, opacity: 0.6, flexShrink: 0 },
  input: {
    flex: 1, background: 'transparent', border: 'none', outline: 'none',
    color: '#f0f0ff', fontSize: 14, padding: '12px 0', fontFamily: 'inherit',
  },
  btn: {
    width: '100%',
    background: 'linear-gradient(135deg, #8b5cf6, #4f7ef8)',
    color: '#fff', border: 'none', borderRadius: 12,
    padding: '14px', fontSize: 15, fontWeight: 700, marginTop: 6,
    boxShadow: '0 4px 20px rgba(139,92,246,0.35)', letterSpacing: 0.3,
  },
  btnLoading: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 },
  btnSpinner: {
    width: 16, height: 16, borderRadius: '50%',
    border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff',
    animation: 'spin 0.7s linear infinite', display: 'inline-block',
  },
  footer: { marginTop: 22, textAlign: 'center', fontSize: 13, color: '#606080' },
  link:   { color: '#8b5cf6', fontWeight: 600 },
};