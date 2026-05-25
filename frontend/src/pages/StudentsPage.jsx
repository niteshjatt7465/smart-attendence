import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, User, ScanFace } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { getStudents, createStudent, updateStudent, deleteStudent } from '@/services/studentService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: '', rollNo: '', branch: 'CSE', semester: 1 });

  const load = () => {
    getStudents()
      .then(({ data }) => setStudents(data.data))
      .catch(() => toast.error('Failed to load students'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setForm({ name: '', rollNo: '', branch: 'CSE', semester: 1 });
    setModal('create');
  };

  const openEdit = (s) => {
    setForm({ name: s.name, rollNo: s.rollNo, branch: s.branch, semester: s.semester });
    setModal(s._id);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal === 'create') {
        await createStudent(form);
        toast.success('Student added');
      } else {
        await updateStudent(modal, form);
        toast.success('Student updated');
      }
      setModal(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this student?')) return;
    try {
      await deleteStudent(id);
      toast.success('Student deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold neon-text">Students</h1>
          <p className="text-white/50 mt-1">Manage student profiles & face data</p>
        </div>
        <Button onClick={openCreate}><Plus className="w-4 h-4" /> Add Student</Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {students.map((s, i) => (
            <motion.div
              key={s._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="overflow-hidden card-3d group">
                <div className="h-24 bg-gradient-to-br from-blue-600/30 to-purple-600/20 relative">
                  <div className="absolute -bottom-8 left-6 w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xl font-bold border-4 border-[#050508] shadow-xl">
                    {s.image ? <img src={s.image} alt="" className="w-full h-full object-cover rounded-xl" /> : s.name?.[0]}
                  </div>
                  {s.faceRegistered && (
                    <span className="absolute top-3 right-3 px-2 py-0.5 text-[10px] rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Face Registered
                    </span>
                  )}
                </div>
                <CardContent className="pt-12 pb-4">
                  <h3 className="font-semibold text-lg">{s.name}</h3>
                  <p className="text-sm text-white/50">{s.rollNo} • {s.branch} • Sem {s.semester}</p>
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm" onClick={() => openEdit(s)}><Pencil className="w-3 h-3" /></Button>
                    <Link to={`/face-register?student=${s._id}`}>
                      <Button variant="glass" size="sm"><ScanFace className="w-3 h-3" /></Button>
                    </Link>
                    <Button variant="destructive" size="sm" onClick={() => handleDelete(s._id)}><Trash2 className="w-3 h-3" /></Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {!students.length && (
            <Card className="col-span-full p-12 text-center text-white/40">
              <User className="w-12 h-12 mx-auto mb-3 opacity-30" />
              No students yet. Add your first student.
            </Card>
          )}
        </div>
      )}

      <AnimatePresence>
        {modal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="glass-panel rounded-2xl p-6 w-full max-w-md border border-white/10"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
            >
              <h2 className="text-xl font-bold mb-4">{modal === 'create' ? 'Add Student' : 'Edit Student'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="mt-1" /></div>
                <div><Label>Roll No</Label><Input value={form.rollNo} onChange={(e) => setForm({ ...form, rollNo: e.target.value })} required className="mt-1" disabled={modal !== 'create'} /></div>
                <div><Label>Branch</Label><Input value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} required className="mt-1" /></div>
                <div><Label>Semester</Label><Input type="number" min={1} max={8} value={form.semester} onChange={(e) => setForm({ ...form, semester: +e.target.value })} required className="mt-1" /></div>
                <div className="flex gap-2">
                  <Button type="submit" className="flex-1">Save</Button>
                  <Button type="button" variant="outline" onClick={() => setModal(null)}>Cancel</Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
