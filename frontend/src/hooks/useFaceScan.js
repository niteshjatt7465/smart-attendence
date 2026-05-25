import { useEffect, useRef } from 'react';

const SCAN_INTERVAL_MS = 600;

/**
 * Throttled face scan — ~1.6 scans/sec instead of 60/sec (prevents UI freeze & input lag).
 */
export function useFaceScan({
  enabled,
  videoRef,
  active,
  modelsLoaded,
  detectFace,
  matchFace,
  students,
  onMark,
  onStatusChange,
  cooldownRef,
}) {
  const lastMatchRef = useRef(null);
  const statusRef = useRef('idle');

  useEffect(() => {
    if (!enabled || !active || !modelsLoaded) return;

    let busy = false;

    const emit = (status, extra) => {
      if (statusRef.current === status && !extra) return;
      statusRef.current = status;
      onStatusChange(status, extra);
    };

    emit('scanning');

    const tick = async () => {
      if (busy || cooldownRef.current) return;
      const video = videoRef.current;
      if (!video || video.readyState < 2) return;

      busy = true;
      try {
        const detection = await detectFace(video);
        if (!detection) {
          emit('scanning');
          return;
        }

        const match = matchFace(detection.descriptor);
        if (match) {
          const student = students.find((s) => s._id === match.studentId);
          if (
            student &&
            lastMatchRef.current !== match.studentId &&
            !cooldownRef.current
          ) {
            lastMatchRef.current = match.studentId;
            emit('matched', { name: student.name, confidence: match.confidence });
            await onMark(match.studentId, student.name, match.confidence);
            return;
          }
        } else {
          emit('unknown', { name: '', confidence: 0 });
        }
      } finally {
        busy = false;
      }
    };

    const id = setInterval(tick, SCAN_INTERVAL_MS);
    tick();

    return () => clearInterval(id);
  }, [
    enabled,
    active,
    modelsLoaded,
    videoRef,
    detectFace,
    matchFace,
    students,
    onMark,
    onStatusChange,
    cooldownRef,
  ]);

  return {
    resetMatch: () => {
      lastMatchRef.current = null;
      statusRef.current = 'idle';
    },
  };
}
