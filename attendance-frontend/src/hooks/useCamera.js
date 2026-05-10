import { useCallback, useRef, useState } from 'react';

const MAX_WIDTH   = 640;   // px — maksimal lebar gambar
const JPEG_QUALITY = 0.70; // 70% — hemat bandwidth, masih jernih

export function useCamera() {
  const videoRef                          = useRef(null);
  const streamRef                         = useRef(null);
  const [isOpen, setIsOpen]               = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [error, setError]                 = useState(null);

  const openCamera = useCallback(async () => {
    setError(null);
    setCapturedPhoto(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setIsOpen(true);
    } catch {
      setError('Tidak dapat mengakses kamera. Pastikan izin kamera sudah diberikan.');
    }
  }, []);

  const closeCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsOpen(false);
  }, []);

  /**
   * Ambil foto dari video, kompres, dan return base64 JPEG.
   * Resize ke MAX_WIDTH jika lebih besar.
   */
  const capturePhoto = useCallback(() => {
    if (!videoRef.current) return null;

    const srcW = videoRef.current.videoWidth;
    const srcH = videoRef.current.videoHeight;

    // Tentukan dimensi output (resize jika perlu)
    let outW = srcW;
    let outH = srcH;
    if (srcW > MAX_WIDTH) {
      outW = MAX_WIDTH;
      outH = Math.round((srcH * MAX_WIDTH) / srcW);
    }

    const canvas = document.createElement('canvas');
    canvas.width  = outW;
    canvas.height = outH;

    const ctx = canvas.getContext('2d');

    // Mirror horizontal (tampilan selfie)
    ctx.translate(outW, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(videoRef.current, 0, 0, outW, outH);

    const base64 = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
    setCapturedPhoto(base64);
    closeCamera();
    return base64;
  }, [closeCamera]);

  const retake = useCallback(() => {
    setCapturedPhoto(null);
    openCamera();
  }, [openCamera]);

  return {
    videoRef,
    isOpen,
    capturedPhoto,
    error,
    openCamera,
    closeCamera,
    capturePhoto,
    retake,
  };
}