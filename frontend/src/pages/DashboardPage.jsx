import { useEffect, useState, lazy, Suspense } from 'react';
import { Users, UserCheck, UserX, Percent } from 'lucide-react';
import { toast } from 'sonner';
import { getDashboardStats } from '@/services/dashboardService';
import { formatTimeIST } from '@/lib/utils';
import { StatCard } from '@/components/dashboard/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const DashboardCharts = lazy(() =>
  import('@/components/dashboard/DashboardCharts').then((m) => ({
    default: m.DashboardCharts,
  }))
);

export default function DashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getDashboardStats()
      .then(({ data }) => setStats(data.data))
      .catch(() => toast.error('Failed to load dashboard'));
  }, []);

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold neon-text">Dashboard</h1>
        <p className="text-white/50 mt-1">Real-time attendance intelligence</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Students" value={stats.totalStudents} icon={Users} gradient="blue" />
        <StatCard title="Present Today" value={stats.presentToday} icon={UserCheck} gradient="green" />
        <StatCard title="Absent Today" value={stats.absentToday} icon={UserX} gradient="purple" />
        <StatCard
          title="Attendance Rate"
          value={stats.attendancePercentage}
          suffix="%"
          icon={Percent}
          gradient="cyan"
        />
      </div>

      <Suspense
        fallback={
          <div className="h-64 flex items-center justify-center text-white/40 text-sm">
            Loading charts…
          </div>
        }
      >
        <DashboardCharts stats={stats} />
      </Suspense>

      {stats.recentAttendance?.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Recent Check-ins</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.recentAttendance.map((a) => (
                <div
                  key={a._id}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/5"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold">
                      {a.studentId?.name?.[0]}
                    </div>
                    <div>
                      <p className="font-medium">{a.studentId?.name}</p>
                      <p className="text-xs text-white/40">
                        {a.studentId?.rollNo} • {a.subject}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-cyan-400">
                    {a.time || formatTimeIST(a.markedAt || a.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
