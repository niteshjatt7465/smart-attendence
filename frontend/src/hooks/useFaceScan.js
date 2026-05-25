import { useEffect, useRef } from 'react';

const SCAN_INTERVAL_MS = 500;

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
  const unknownCountRef = useRef(0);

  useEffect(() => {
    if (!enabled || !active || !modelsLoaded) return;

    let busy = false;

    const emit = (status, extra) => {
      if (status === 'unknown') {
        unknownCountRef.current += 1;
        if (unknownCountRef.current % 4 !== 0 && statusRef.current === 'unknown') return;
      } else {
        unknownCountRef.current = 0;
      }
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

        const result = matchFace(detection.descriptor);
        if (result?.matched) {
          const student = students.find((s) => String(s._id) === String(result.studentId));
          if (
            student &&
            lastMatchRef.current !== result.studentId &&
            !cooldownRef.current
          ) {
            lastMatchRef.current = result.studentId;
            emit('matched', {
              name: student.name,
              confidence: result.confidence,
              distance: result.distance,
            });
            await onMark(result.studentId, student.name, result.confidence);
            return;
          }
          emit('detected', {
            name: student?.name || result.name,
            confidence: result.confidence,
          });
        } else {
          emit('unknown', {
            name: '',
            confidence: 0,
            distance: result?.closestDistance ?? null,
          });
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
      unknownCountRef.current = 0;
    },
  };
}
