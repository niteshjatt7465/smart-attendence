import { useEffect, useState, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Camera, Save, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { getStudents, registerFace } from '@/services/studentService';
import { useFaceApi } from '@/hooks/useFaceApi';
import { useWebcam } from '@/hooks/useWebcam';
import { FaceCamera } from '@/components/face/FaceCamera';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function FaceRegisterPage() {
  const [searchParams] = useSearchParams();
  const [students, setStudents] = useState([]);
  const [selectedId, setSelectedId] = useState(searchParams.get('student') || '');
  const [samples, setSamples] = useState([]);
  const [status, setStatus] = useState('idle');
  const canvasRef = useRef(null);
  const { videoRef, active, error: cameraError, starting, start, stop } = useWebcam({ autoStart: true });
  const { modelsLoaded, loading: modelsLoading, error: modelsError, getDescriptor } = useFaceApi();

  useEffect(() => {
    if (cameraError) toast.error(cameraError, { duration: 6000 });
  }, [cameraError]);

  useEffect(() => {
    getStudents().then(({ data }) => {
      setStudents(data.data);
      if (!selectedId && data.data[0]) setSelectedId(data.data[0]._id);
    });
  }, []);

  const captureSample = useCallback(async () => {
    if (!videoRef.current || !modelsLoaded) return;
    setStatus('scanning');
    const descriptor = await getDescriptor(videoRef.current);
    if (!descriptor) {
      setStatus('idle');
      toast.error('No face detected. Position your face in frame.');
      return;
    }
    setSamples((prev) => [...prev, Array.from(descriptor)]);
    setStatus('detected');
    toast.success(`Sample ${samples.length + 1} captured`);
    setTimeout(() => setStatus('idle'), 1500);
  }, [videoRef, modelsLoaded, getDescriptor, samples.length]);

  const handleSave = async () => {
    if (!selectedId || samples.length < 1) {
      toast.error('Capture at least 1 face sample');
      return;
    }
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 200;
      canvas.height = 200;
      const ctx = canvas.getContext('2d');
      if (videoRef.current) {
        ctx.drawImage(videoRef.current, 0, 0, 200, 200);
      }
      await registerFace(selectedId, {
        descriptors: samples,
        image: canvas.toDataURL('image/jpeg', 0.8),
      });
      setStatus('marked');
      toast.success('Face registered successfully!');
      setSamples([]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  const selected = students.find((s) => s._id === selectedId);

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-display font-bold neon-text">Face Registration</h1>
        <p className="text-white/50 mt-1">Capture multiple samples for accurate AI matching</p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <FaceCamera
            videoRef={videoRef}
            canvasRef={canvasRef}
            active={active}
            status={modelsLoading ? 'loading' : status}
            modelsLoading={modelsLoading}
            modelsError={modelsError}
            cameraError={cameraError}
            studentName={selected?.name}
          />
          <div className="flex flex-wrap gap-3 mt-4 justify-center">
            {!active ? (
              <Button onClick={start} disabled={starting}>
                <Camera className="w-4 h-4" />
                {starting ? 'Starting…' : cameraError ? 'Retry Camera' : 'Start Camera'}
              </Button>
            ) : (
              <>
                <Button onClick={captureSample} disabled={!modelsLoaded}>
                  <Camera className="w-4 h-4" /> Capture Sample
                </Button>
                <Button variant="outline" onClick={() => setSamples([])}><RotateCcw className="w-4 h-4" /> Reset</Button>
                <Button onClick={stop} variant="ghost">Stop</Button>
                <Button onClick={handleSave} disabled={samples.length < 1}><Save className="w-4 h-4" /> Save ({samples.length})</Button>
              </>
            )}
          </div>
          {!modelsLoaded && !modelsLoading && (
            <p className="text-center text-xs text-amber-400 mt-2">AI models still loading — wait before capturing face</p>
          )}
        </div>

        <Card>
          <CardHeader><CardTitle>Select Student</CardTitle></CardHeader>
          <CardContent>
            <select
              value={selectedId}
              onChange={(e) => { setSelectedId(e.target.value); setSamples([]); }}
              className="w-full h-11 rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white mb-4"
            >
              {students.map((s) => (
                <option key={s._id} value={s._id} className="bg-[#0a0a12]">
                  {s.name} ({s.rollNo})
                </option>
              ))}
            </select>
            <p className="text-sm text-white/50 mb-4">
              Capture 3–5 samples from different angles for best accuracy.
            </p>
            <div className="flex flex-wrap gap-2">
              {samples.map((_, i) => (
                <div key={i} className="w-10 h-10 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-xs text-emerald-400">
                  {i + 1}
                </div>
              ))}
            </div>
            {selected?.faceRegistered && (
              <p className="mt-4 text-xs text-amber-400">⚠ Re-registering will replace existing face data</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
