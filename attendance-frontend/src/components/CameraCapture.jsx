import { useEffect } from 'react';
import { useCamera } from '../hooks/useCamera';

/**
 * CameraCapture — kompres foto di frontend sebelum dikirim ke backend.
 * Ukuran max: 640px lebar, kualitas JPEG 0.7
 */
export default function CameraCapture({ onCapture, onClose, buttonLabel = 'Ambil Foto' }) {
  const {
    videoRef, isOpen, capturedPhoto, error,
    openCamera, capturePhoto, retake, closeCamera,
  } = useCamera();

  useEffect(() => {
    openCamera();
    return () => closeCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCapture = () => {
    const photo = capturePhoto();   // sudah dikompres di useCamera
    if (photo) onCapture(photo);
  };

  return (
    <div style={S.overlay}>
      <div style={S.modal} className="animate-fade-scale">
        <div style={S.modalHeader}>
          <h3 style={S.title}>{buttonLabel}</h3>
          <button onClick={onClose} style={S.closeBtn} aria-label="Tutup kamera">✕</button>
        </div>

        {error && <p style={S.error}>{error}</p>}

        {/* Preview */}
        <div style={S.previewWrap}>
          {!capturedPhoto ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={S.video}
            />
          ) : (
            <img src={capturedPhoto} alt="preview foto" style={S.video} />
          )}
          {/* Overlay frame */}
          <div style={S.frameBorder} />
        </div>

        {/* Timestamp */}
        <p style={S.timestamp}>
          🕐 {new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' })}
        </p>

        {/* Actions */}
        <div style={S.actions}>
          {!capturedPhoto ? (
            <>
              <button
                id="btn-capture"
                onClick={handleCapture}
                disabled={!isOpen}
                style={{ ...S.btn, ...S.btnCapture, opacity: isOpen ? 1 : 0.5 }}
              >
                📸 Ambil Foto
              </button>
              <button id="btn-cancel-camera" onClick={onClose} style={{ ...S.btn, ...S.btnCancel }}>
                Batal
              </button>
            </>
          ) : (
            <>
              <button id="btn-retake" onClick={retake} style={{ ...S.btn, ...S.btnRetake }}>
                🔄 Ulangi
              </button>
              <button
                id="btn-use-photo"
                onClick={() => onCapture(capturedPhoto)}
                style={{ ...S.btn, ...S.btnSubmit }}
              >
                ✅ Gunakan Foto Ini
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const S = {
  overlay: {
    position: 'fixed', inset: 0,
    background: 'rgba(0,0,0,0.85)',
    backdropFilter: 'blur(8px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000, padding: 16,
  },
  modal: {
    background: 'rgba(20,20,40,0.95)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 24, padding: '24px 20px',
    width: '100%', maxWidth: 420,
    boxShadow: '0 24px 64px rgba(0,0,0,0.7)',
  },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title:       { margin: 0, fontSize: 17, fontWeight: 700, color: '#f0f0ff' },
  closeBtn: {
    background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 8, width: 32, height: 32,
    color: '#a0a0c0', fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  error:       { color: '#fca5a5', fontSize: 13, marginBottom: 12, background: 'rgba(239,68,68,0.12)', borderRadius: 8, padding: '8px 12px' },
  previewWrap: { borderRadius: 14, overflow: 'hidden', marginBottom: 12, position: 'relative', background: '#000' },
  video:       { width: '100%', borderRadius: 14, display: 'block', transform: 'scaleX(-1)', maxHeight: 300, objectFit: 'cover' },
  frameBorder: {
    position: 'absolute', inset: 0, borderRadius: 14,
    border: '2px solid rgba(79,126,248,0.4)',
    boxShadow: 'inset 0 0 30px rgba(79,126,248,0.1)',
    pointerEvents: 'none',
  },
  timestamp:   { fontSize: 12, color: '#606080', textAlign: 'center', margin: '0 0 16px' },
  actions:     { display: 'flex', gap: 10 },
  btn:         { flex: 1, border: 'none', borderRadius: 12, padding: '12px 0', fontWeight: 700, fontSize: 14, fontFamily: 'inherit', transition: 'all 0.2s' },
  btnCapture:  { background: 'linear-gradient(135deg,#4f7ef8,#8b5cf6)', color: '#fff', boxShadow: '0 4px 16px rgba(79,126,248,0.35)' },
  btnCancel:   { background: 'rgba(255,255,255,0.08)', color: '#a0a0c0', border: '1px solid rgba(255,255,255,0.1)' },
  btnRetake:   { background: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.3)' },
  btnSubmit:   { background: 'linear-gradient(135deg,#10b981,#059669)', color: '#fff', boxShadow: '0 4px 16px rgba(16,185,129,0.35)' },
};