import React from 'react';

export default function LoadingScreen({ message = 'Memuat...' }) {
  return (
    <div style={styles.overlay}>
      <div style={styles.box} className="animate-fade-scale">
        {/* Logo / icon */}
        <div style={styles.iconWrap}>
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <rect width="48" height="48" rx="14" fill="url(#grad)" />
            <path d="M24 12v6M24 30v6M12 24h6M30 24h6" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
            <circle cx="24" cy="24" r="5" stroke="#fff" strokeWidth="2.5"/>
            <defs>
              <linearGradient id="grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                <stop stopColor="#4f7ef8"/>
                <stop offset="1" stopColor="#8b5cf6"/>
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Spinner */}
        <div style={styles.spinnerRing}>
          <div style={styles.spinner} />
        </div>

        <p style={styles.message}>{message}</p>
        <p style={styles.sub}>Sistem Absensi Lab</p>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #0d1b2a 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  },
  box: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 20,
  },
  iconWrap: {
    borderRadius: 18,
    boxShadow: '0 0 40px rgba(79, 126, 248, 0.4)',
  },
  spinnerRing: {
    width: 56,
    height: 56,
    borderRadius: '50%',
    border: '3px solid rgba(79, 126, 248, 0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinner: {
    width: 48,
    height: 48,
    borderRadius: '50%',
    border: '3px solid transparent',
    borderTopColor: '#4f7ef8',
    borderRightColor: '#8b5cf6',
    animation: 'spin 0.8s linear infinite',
  },
  message: {
    fontSize: 18,
    fontWeight: 700,
    color: '#f0f0ff',
    letterSpacing: 0.3,
  },
  sub: {
    fontSize: 13,
    color: '#606080',
    fontWeight: 500,
  },
};
