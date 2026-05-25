import { useEffect, useState, useMemo } from 'react';
import { toast } from 'sonner';
import { getFaceData } from '@/services/studentService';
import { useFaceApi } from '@/hooks/useFaceApi';
import { AttendanceScanner } from '@/components/attendance/AttendanceScanner';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AttendancePage() {
  const [subject, setSubject] = useState('Computer Science');
  const [students, setStudents] = useState([]);
  const { modelsLoaded, loading: modelsLoading, error: modelsError, buildMatcher } = useFaceApi();

  useEffect(() => {
    getFaceData()
      .then(({ data }) => {
        setStudents(data.data);
        buildMatcher(data.data);
      })
      .catch(() => toast.error('Failed to load face data'));
  }, [buildMatcher]);

  const scannerProps = useMemo(
    () => ({
      subject,
      students,
      modelsLoaded,
      modelsLoading,
      modelsError,
    }),
    [subject, students, modelsLoaded, modelsLoading, modelsError]
  );

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold neon-text">Live Attendance</h1>
        <p className="text-white/50 mt-1">AI-powered real-time face recognition</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="max-w-xs">
            <Label>Subject</Label>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1"
              autoComplete="off"
            />
          </div>
          <AttendanceScanner {...scannerProps} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Registered Faces</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-display font-bold text-cyan-400 mb-4">{students.length}</p>
            <p className="text-sm text-white/50">Students ready for recognition</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
