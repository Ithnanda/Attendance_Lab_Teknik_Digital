import React from 'react';
import logoLtd from '../assets/LOGO TD.png'; 

export default function LoadingScreen({ message = 'Mohon tunggu...' }) {
  // Kita kunci di gaya glassmorphism yang bening

  const styles = {
    overlay: {
      position: 'fixed',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      // PAKAI BACKGROUND YANG SAMA
      background: 'url("/background.png") no-repeat center center fixed', 
      backgroundSize: 'cover',
      fontFamily: "'Poppins', sans-serif",
    },
    // Lapisan putih transparan biar foto background tetep kelihatan
    bgOverlay: {
      position: 'absolute',
      inset: 0,
      backgroundColor: 'rgba(255, 255, 255, 0.45)', 
      zIndex: 0,
    },
    card: {
      // EFEK KACA 30%
      background: 'rgba(255, 255, 255, 0.3)',
      backdropFilter: 'blur(25px)',
      WebkitBackdropFilter: 'blur(25px)',
      border: '1px solid rgba(0, 0, 128, 0.12)',
      borderRadius: '35px',
      padding: '40px 30px',
      width: '100%',
      maxWidth: '300px',
      boxShadow: '0 20px 50px rgba(0, 0, 0, 0.05)',
      position: 'relative',
      zIndex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center',
    },
    logoWrap: {
      width: '75px',
      height: '75px',
      background: '#fff',
      borderRadius: '22px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '25px',
      boxShadow: '0 8px 20px rgba(0,0,0,0.06)',
    },
    spinnerRing: {
      width: '50px',
      height: '50px',
      borderRadius: '50%',
      border: '3px solid rgba(0, 0, 128, 0.1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '20px',
    },
    spinner: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      border: '3px solid transparent',
      borderTopColor: '#000080', // NAVY BLUE SEPERTI TOMBOL
      animation: 'spin 0.8s linear infinite',
    },
    message: {
      fontSize: '20px',
      fontWeight: '800',
      color: '#0f172a',
      marginBottom: '5px',
    },
    sub: {
      fontSize: '13px',
      color: '#64748b',
      fontWeight: '500',
    },
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.bgOverlay} />
      
      {/* Animasi Spinner */}
      <style>
        {`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}
      </style>

      <div style={styles.card} className="animate-fade-scale">
        <div style={styles.logoWrap}>
          <img 
            src={logoLtd} 
            alt="Logo LTD" 
            style={{ width: '75%', height: '75%', objectFit: 'contain' }} 
          />
        </div>

        <div style={styles.spinnerRing}>
          <div style={styles.spinner} />
        </div>

        <p style={styles.message}>{message}</p>
        <p style={styles.sub}>Sistem Absensi Lab</p>
      </div>
    </div>
  );
}