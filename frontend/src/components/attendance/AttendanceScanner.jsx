import { memo, useState, useCallback, useRef, useEffect } from 'react';
import { Play, Square } from 'lucide-react';
import { toast } from 'sonner';
import { markAttendance } from '@/services/attendanceService';
import { useWebcam } from '@/hooks/useWebcam';
import { useFaceScan } from '@/hooks/useFaceScan';
import { FaceCamera } from '@/components/face/FaceCamera';
import { Button } from '@/components/ui/button';

/**
 * Uses parent's useFaceApi instance so buildMatcher + matchFace share the same registry.
 */
export const AttendanceScanner = memo(function AttendanceScanner({
  subject,
  students,
  modelsLoaded,
  modelsLoading,
  modelsError,
  detectFace,
  matchFace,
}) {
  const [status, setStatus] = useState('idle');
  const [confidence, setConfidence] = useState(0);
  const [studentName, setStudentName] = useState('');
  const [scanning, setScanning] = useState(false);
  const [recentMarks, setRecentMarks] = useState([]);
  const [lastDistance, setLastDistance] = useState(null);
  const canvasRef = useRef(null);
  const cooldownRef = useRef(false);

  const { videoRef, active, error: cameraError, starting, start, stop } = useWebcam({
    autoStart: true,
  });

  useEffect(() => {
    if (cameraError) toast.error(cameraError, { duration: 5000 });
  }, [cameraError]);

  const handleMark = useCallback(
    async (studentId, name, conf) => {
      if (cooldownRef.current) return;
      cooldownRef.current = true;
      try {
        const { data } = await markAttendance({ studentId, subject });
        const markedTime = data.data?.time || data.data?.markedAt;
        setStatus('marked');
        setStudentName(name);
        setConfidence(conf);
        setRecentMarks((prev) => [
          { name, time: markedTime },
          ...prev.slice(0, 9),
        ]);
        toast.success(`Attendance marked for ${name}`, {
          description: markedTime ? `Time: ${markedTime}` : undefined,
        });
        setTimeout(() => {
          setStatus('scanning');
          cooldownRef.current = false;
        }, 2500);
      } catch (err) {
        if (err.response?.status === 409) {
          setStatus('duplicate');
          toast.warning('Already marked today');
        } else {
          toast.error('Failed to mark attendance');
          setStatus('scanning');
        }
        setTimeout(() => {
          cooldownRef.current = false;
        }, 2000);
      }
    },
    [subject]
  );

  const onStatusChange = useCallback((next, extra) => {
    setStatus(next);
    if (extra) {
      setStudentName(extra.name ?? '');
      setConfidence(extra.confidence ?? 0);
      if (extra.distance != null) setLastDistance(extra.distance);
    }
  }, []);

  const { resetMatch } = useFaceScan({
    enabled: scanning,
    videoRef,
    active,
    modelsLoaded,
    detectFace,
    matchFace,
    students,
    onMark: handleMark,
    onStatusChange,
    cooldownRef,
  });

  const toggleScan = async () => {
    if (!scanning) {
      if (!active) {
        await start();
        if (!videoRef.current?.srcObject) {
          toast.error('Camera not ready');
          return;
        }
      }
      if (!modelsLoaded) {
        toast.error('AI models still loading');
        return;
      }
      if (!students.length) {
        toast.error('No faces registered. Go to Face Register and capture 3+ samples, then Save.');
        return;
      }
      resetMatch();
      setScanning(true);
      setStatus('scanning');
      toast.info(`Scanning ${students.length} registered face(s)…`);
    } else {
      setScanning(false);
      setStatus('idle');
      resetMatch();
    }
  };

  return (
    <>
      <FaceCamera
        videoRef={videoRef}
        canvasRef={canvasRef}
        active={active}
        status={modelsLoading ? 'loading' : status}
        confidence={confidence}
        studentName={studentName}
        modelsLoading={modelsLoading}
        modelsError={modelsError}
        cameraError={cameraError}
      />
      {scanning && lastDistance != null && status === 'unknown' && (
        <p className="text-center text-xs text-amber-400/90 mt-2">
          Closest match distance: {lastDistance.toFixed(3)} (need ≤ 0.58) — re-register face with better lighting
        </p>
      )}
      <div className="flex flex-wrap gap-3 justify-center mt-4">
        <Button onClick={toggleScan} size="lg" disabled={!modelsLoaded && !scanning}>
          {scanning ? (
            <>
              <Square className="w-4 h-4" /> Stop Scanning
            </>
          ) : (
            <>
              <Play className="w-4 h-4" /> Start Live Scan
            </>
          )}
        </Button>
        {!active ? (
          <Button variant="outline" onClick={start} disabled={starting}>
            {starting ? 'Starting…' : cameraError ? 'Retry Camera' : 'Start Camera'}
          </Button>
        ) : (
          <Button variant="outline" onClick={stop}>
            Stop Camera
          </Button>
        )}
      </div>
      {recentMarks.length > 0 && (
        <div className="mt-4 space-y-2 max-h-40 overflow-y-auto">
          {recentMarks.map((m, i) => (
            <div
              key={i}
              className="flex justify-between p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-sm"
            >
              <span>{m.name}</span>
              <span className="text-white/40">{m.time}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
});
