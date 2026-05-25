import { useEffect, useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Play, Square } from 'lucide-react';
import { toast } from 'sonner';
import { getFaceData } from '@/services/studentService';
import { markAttendance } from '@/services/attendanceService';
import { useFaceApi } from '@/hooks/useFaceApi';
import { useWebcam } from '@/hooks/useWebcam';
import { FaceCamera } from '@/components/face/FaceCamera';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AttendancePage() {
  const [subject, setSubject] = useState('Computer Science');
  const [students, setStudents] = useState([]);
  const [status, setStatus] = useState('idle');
  const [confidence, setConfidence] = useState(0);
  const [studentName, setStudentName] = useState('');
  const [scanning, setScanning] = useState(false);
  const [recentMarks, setRecentMarks] = useState([]);
  const canvasRef = useRef(null);
  const lastMatchRef = useRef(null);
  const cooldownRef = useRef(false);
  const { videoRef, active, error: cameraError, starting, start, stop } = useWebcam({ autoStart: true });
  const { modelsLoaded, loading: modelsLoading, error: modelsError, buildMatcher, detectFace, matchFace } = useFaceApi();

  useEffect(() => {
    if (cameraError) toast.error(cameraError, { duration: 6000 });
  }, [cameraError]);

  useEffect(() => {
    getFaceData()
      .then(({ data }) => {
        setStudents(data.data);
        buildMatcher(data.data);
      })
      .catch(() => toast.error('Failed to load face data'));
  }, [buildMatcher]);

  const handleMark = useCallback(async (studentId, name, conf) => {
    if (cooldownRef.current) return;
    cooldownRef.current = true;
    try {
      await markAttendance({ studentId, subject });
      setStatus('marked');
      setStudentName(name);
      setConfidence(conf);
      setRecentMarks((prev) => [{ name, time: new Date().toLocaleTimeString() }, ...prev.slice(0, 9)]);
      toast.success(`Attendance marked for ${name}`);
      setTimeout(() => {
        setStatus('scanning');
        cooldownRef.current = false;
        lastMatchRef.current = null;
      }, 3000);
    } catch (err) {
      if (err.response?.status === 409) {
        setStatus('duplicate');
        toast.warning('Already marked today');
      } else {
        toast.error('Failed to mark attendance');
        setStatus('scanning');
      }
      setTimeout(() => { cooldownRef.current = false; }, 2000);
    }
  }, [subject]);

  const scanLoop = useCallback(async () => {
    if (!scanning || !videoRef.current || !modelsLoaded || !active) return;
    setStatus('scanning');
    const detection = await detectFace(videoRef.current);
    if (!detection) {
      requestAnimationFrame(scanLoop);
      return;
    }
    setStatus('detected');
    const match = matchFace(detection.descriptor);
    if (match) {
      const student = students.find((s) => s._id === match.studentId);
      if (student && lastMatchRef.current !== match.studentId && !cooldownRef.current) {
        lastMatchRef.current = match.studentId;
        setStatus('matched');
        setStudentName(student.name);
        setConfidence(match.confidence);
        await handleMark(match.studentId, student.name, match.confidence);
        return;
      }
    } else {
      setStatus('unknown');
      setStudentName('');
      setConfidence(0);
    }
    if (scanning) requestAnimationFrame(scanLoop);
  }, [scanning, videoRef, modelsLoaded, active, detectFace, matchFace, students, handleMark]);

  useEffect(() => {
    if (scanning && active && modelsLoaded) {
      const id = requestAnimationFrame(scanLoop);
      return () => cancelAnimationFrame(id);
    }
  }, [scanning, active, modelsLoaded, scanLoop]);

  const toggleScan = async () => {
    if (!scanning) {
      if (!active) {
        await start();
        if (!videoRef.current?.srcObject) {
          toast.error('Camera not ready. Allow permission and try again.');
          return;
        }
      }
      if (!modelsLoaded) {
        toast.error('AI models still loading. Wait a few seconds.');
        return;
      }
      if (!students.length) {
        toast.error('No registered faces. Register students first.');
        return;
      }
      setScanning(true);
      setStatus('scanning');
    } else {
      setScanning(false);
      setStatus('idle');
    }
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-display font-bold neon-text">Live Attendance</h1>
        <p className="text-white/50 mt-1">AI-powered real-time face recognition</p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="max-w-xs">
            <Label>Subject</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1" />
          </div>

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

          <div className="flex flex-wrap gap-3 justify-center">
            <Button onClick={toggleScan} size="lg" disabled={!subject || (!modelsLoaded && !scanning)}>
              {scanning ? <><Square className="w-4 h-4" /> Stop Scanning</> : <><Play className="w-4 h-4" /> Start Live Scan</>}
            </Button>
            {!active ? (
              <Button variant="outline" onClick={start} disabled={starting}>
                {starting ? 'Starting…' : cameraError ? 'Retry Camera' : 'Start Camera'}
              </Button>
            ) : (
              <Button variant="outline" onClick={stop}>Stop Camera</Button>
            )}
          </div>
        </div>

        <Card>
          <CardHeader><CardTitle>Registered Faces</CardTitle></CardHeader>
          <CardContent>
            <p className="text-3xl font-display font-bold text-cyan-400 mb-4">{students.length}</p>
            <p className="text-sm text-white/50 mb-4">Students ready for recognition</p>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {recentMarks.map((m, i) => (
                <div key={i} className="flex justify-between p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-sm">
                  <span>{m.name}</span>
                  <span className="text-white/40">{m.time}</span>
                </div>
              ))}
              {!recentMarks.length && <p className="text-xs text-white/30">No marks yet this session</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
