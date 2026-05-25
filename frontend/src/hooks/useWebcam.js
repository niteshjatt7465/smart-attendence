import { useRef, useState, useCallback, useEffect } from 'react';

function getCameraErrorMessage(err) {
  if (!navigator.mediaDevices?.getUserMedia) {
    return 'Camera requires HTTPS. Open the site via https:// (Vercel URL), not http://';
  }
  const name = err?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Camera blocked. Click the lock icon in the address bar and allow Camera, then refresh.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'No camera found. Connect a webcam or use a phone with camera.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Camera is in use by another app (Zoom, Teams, etc.). Close it and try again.';
  }
  return err?.message || 'Could not start camera';
}

export function useWebcam({ autoStart = false } = {}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const startingRef = useRef(false);
  const [active, setActive] = useState(false);
  const [error, setError] = useState(null);
  const [starting, setStarting] = useState(false);

  const attachStreamToVideo = useCallback(async (mediaStream) => {
    const video = videoRef.current;
    if (!video) return false;

    video.srcObject = mediaStream;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', 'true');
    video.setAttribute('webkit-playsinline', 'true');

    try {
      await video.play();
      return true;
    } catch {
      try {
        video.muted = true;
        await video.play();
        return true;
      } catch {
        return false;
      }
    }
  }, []);

  const start = useCallback(async () => {
    if (startingRef.current) return;
    startingRef.current = true;
    setStarting(true);
    setError(null);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw Object.assign(new Error('HTTPS_REQUIRED'), { name: 'HTTPS_REQUIRED' });
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640, max: 640 },
          height: { ideal: 480, max: 480 },
          facingMode: 'user',
          frameRate: { ideal: 24, max: 30 },
        },
        audio: false,
      });

      streamRef.current = mediaStream;

      let attached = await attachStreamToVideo(mediaStream);
      if (!attached) {
        for (let i = 0; i < 30; i++) {
          await new Promise((r) => requestAnimationFrame(r));
          attached = await attachStreamToVideo(mediaStream);
          if (attached) break;
        }
      }

      if (!attached) {
        throw new Error('Video element not ready. Please try again.');
      }

      setActive(true);
    } catch (err) {
      console.error('Webcam error:', err);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setActive(false);
      setError(getCameraErrorMessage(err));
    } finally {
      startingRef.current = false;
      setStarting(false);
    }
  }, [attachStreamToVideo]);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setActive(false);
    setError(null);
  }, []);

  const startRef = useRef(start);
  startRef.current = start;

  useEffect(() => {
    if (!autoStart) return;
    const t = setTimeout(() => startRef.current(), 500);
    return () => clearTimeout(t);
  }, [autoStart]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, []);

  return { videoRef, active, error, starting, start, stop };
}
