import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Users, UserCheck, UserX, Percent, Brain, Sparkles } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { toast } from 'sonner';
import { getDashboardStats } from '@/services/dashboardService';
import { StatCard } from '@/components/dashboard/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { revealPage, staggerCards } from '@/animations/gsapAnimations';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const pageRef = useRef(null);
  const cardsRef = useRef(null);

  useEffect(() => {
    getDashboardStats()
      .then(({ data }) => setStats(data.data))
      .catch(() => toast.error('Failed to load dashboard'));
  }, []);

  useEffect(() => {
    if (stats) {
      revealPage(pageRef.current);
      staggerCards('.stat-card');
    }
  }, [stats]);

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div ref={pageRef}>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h1 className="text-3xl font-display font-bold">
          <span className="neon-text">Dashboard</span>
        </h1>
        <p className="text-white/50 mt-1">Real-time attendance intelligence</p>
      </motion.div>

      <div ref={cardsRef} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <div className="stat-card"><StatCard title="Total Students" value={stats.totalStudents} icon={Users} gradient="blue" delay={0} /></div>
        <div className="stat-card"><StatCard title="Present Today" value={stats.presentToday} icon={UserCheck} gradient="green" delay={0.1} /></div>
        <div className="stat-card"><StatCard title="Absent Today" value={stats.absentToday} icon={UserX} gradient="purple" delay={0.2} /></div>
        <div className="stat-card"><StatCard title="Attendance Rate" value={stats.attendancePercentage} suffix="%" icon={Percent} gradient="cyan" delay={0.3} /></div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              Weekly Attendance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={stats.weeklyAttendance}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" stroke="#ffffff40" fontSize={12} />
                <YAxis stroke="#ffffff40" fontSize={12} />
                <Tooltip contentStyle={{ background: '#0a0a12', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
                <Area type="monotone" dataKey="count" stroke="#3b82f6" fill="url(#colorCount)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-400" />
              AI Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.insights?.map((insight, i) => (
              <motion.div
                key={i}
                className="p-3 rounded-xl bg-white/5 border border-white/10 text-sm"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.15 }}
              >
                <span className={`inline-block w-2 h-2 rounded-full mr-2 ${
                  insight.type === 'success' ? 'bg-green-400' :
                  insight.type === 'warning' ? 'bg-amber-400' :
                  insight.type === 'ai' ? 'bg-purple-400' : 'bg-blue-400'
                }`} />
                {insight.text}
              </motion.div>
            ))}
          </CardContent>
        </Card>
      </div>

      {stats.subjectStats?.length > 0 && (
        <Card className="mt-6">
          <CardHeader><CardTitle>Subject-wise Today</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats.subjectStats.map((s) => ({ subject: s._id, count: s.count }))}>
                <XAxis dataKey="subject" stroke="#ffffff40" fontSize={11} />
                <YAxis stroke="#ffffff40" />
                <Tooltip contentStyle={{ background: '#0a0a12', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
                <Bar dataKey="count" fill="url(#barGrad)" radius={[8, 8, 0, 0]} />
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {stats.recentAttendance?.length > 0 && (
        <Card className="mt-6">
          <CardHeader><CardTitle>Recent Check-ins</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.recentAttendance.map((a) => (
                <div key={a._id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/8 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold">
                      {a.studentId?.name?.[0]}
                    </div>
                    <div>
                      <p className="font-medium">{a.studentId?.name}</p>
                      <p className="text-xs text-white/40">{a.studentId?.rollNo} • {a.subject}</p>
                    </div>
                  </div>
                  <span className="text-xs text-cyan-400">{a.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
