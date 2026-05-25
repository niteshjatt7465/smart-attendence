import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FileDown, FileSpreadsheet, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { getDailyReport } from '@/services/attendanceService';
import { exportPDF, exportExcel, downloadBlob, getMonthlyReport } from '@/services/reportService';
import { getToday } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ReportsPage() {
  const [date, setDate] = useState(getToday());
  const [subject, setSubject] = useState('');
  const [report, setReport] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadDaily = () => {
    setLoading(true);
    getDailyReport({ date, subject: subject || undefined })
      .then(({ data }) => setReport(data.data))
      .catch(() => toast.error('Failed to load report'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadDaily(); }, []);

  const handleExportPDF = async () => {
    try {
      const res = await exportPDF({ date, subject: subject || undefined });
      downloadBlob(res.data, `attendance-${date}.pdf`);
      toast.success('PDF downloaded');
    } catch {
      toast.error('PDF export failed');
    }
  };

  const handleExportExcel = async () => {
    try {
      const res = await exportExcel({ date, subject: subject || undefined });
      downloadBlob(res.data, `attendance-${date}.xlsx`);
      toast.success('Excel downloaded');
    } catch {
      toast.error('Excel export failed');
    }
  };

  const loadMonthly = async () => {
    const now = new Date();
    try {
      const { data } = await getMonthlyReport({
        month: now.getMonth() + 1,
        year: now.getFullYear(),
        subject: subject || undefined,
      });
      setMonthly(data.data);
    } catch {
      toast.error('Monthly report failed');
    }
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-display font-bold neon-text">Reports</h1>
        <p className="text-white/50 mt-1">Daily, monthly & exportable attendance data</p>
      </motion.div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <Label>Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 w-44" />
            </div>
            <div>
              <Label>Subject (optional)</Label>
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="All subjects" className="mt-1 w-48" />
            </div>
            <Button onClick={loadDaily} disabled={loading}><Calendar className="w-4 h-4" /> Load Report</Button>
            <Button variant="outline" onClick={handleExportPDF}><FileDown className="w-4 h-4" /> Export PDF</Button>
            <Button variant="outline" onClick={handleExportExcel}><FileSpreadsheet className="w-4 h-4" /> Export Excel</Button>
            <Button variant="glass" onClick={loadMonthly}>Monthly View</Button>
          </div>
        </CardContent>
      </Card>

      {report && (
        <div className="grid sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total', value: report.totalStudents, color: 'text-blue-400' },
            { label: 'Present', value: report.presentCount, color: 'text-emerald-400' },
            { label: 'Absent', value: report.absentCount, color: 'text-red-400' },
            { label: 'Rate', value: `${report.percentage}%`, color: 'text-cyan-400' },
          ].map((s) => (
            <Card key={s.label} className="p-4 text-center">
              <p className="text-xs text-white/40">{s.label}</p>
              <p className={`text-2xl font-display font-bold ${s.color}`}>{s.value}</p>
            </Card>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-emerald-400">Present ({report?.present?.length || 0})</CardTitle></CardHeader>
          <CardContent className="max-h-80 overflow-y-auto space-y-2">
            {report?.present?.map((a) => (
              <div key={a._id} className="flex justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <span>{a.studentId?.name}</span>
                <span className="text-xs text-white/40">{a.time}</span>
              </div>
            )) || <p className="text-white/30 text-sm">No data</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-red-400">Absent ({report?.absent?.length || 0})</CardTitle></CardHeader>
          <CardContent className="max-h-80 overflow-y-auto space-y-2">
            {report?.absent?.map((item, i) => (
              <div key={i} className="p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                {item.student?.name} — {item.student?.rollNo}
              </div>
            )) || <p className="text-white/30 text-sm">No data</p>}
          </CardContent>
        </Card>
      </div>

      {monthly?.report && (
        <Card className="mt-6">
          <CardHeader><CardTitle>Monthly Summary — {monthly.month}/{monthly.year}</CardTitle></CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-white/40 border-b border-white/10">
                  <th className="text-left py-2">Student</th>
                  <th className="text-right py-2">Present</th>
                  <th className="text-right py-2">Total</th>
                  <th className="text-right py-2">%</th>
                </tr>
              </thead>
              <tbody>
                {monthly.report.slice(0, 20).map((r, i) => (
                  <tr key={i} className="border-b border-white/5">
                    <td className="py-2">{r.student?.name}</td>
                    <td className="text-right">{r.present}</td>
                    <td className="text-right">{r.total}</td>
                    <td className="text-right text-cyan-400">{r.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
