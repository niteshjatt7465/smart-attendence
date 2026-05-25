import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, GraduationCap, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { seedUsers } from '@/services/authService';
import { ParticleBackground } from '@/components/effects/ParticleBackground';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function LoginPage() {
  const [role, setRole] = useState('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password, role);
      toast.success('Welcome back!', { description: `Logged in as ${role}` });
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    try {
      const { data } = await seedUsers();
      toast.success('Demo users created', {
        description: `Admin: admin@smartface.ai / admin123`,
      });
      setEmail('admin@smartface.ai');
      setPassword('admin123');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Seed failed — users may already exist');
      setEmail('admin@smartface.ai');
      setPassword('admin123');
    }
  };

  return (
    <div className="min-h-screen animated-gradient flex items-center justify-center p-4">
      <ParticleBackground />

      <motion.div
        className="relative z-10 w-full max-w-md"
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center neon-glow-blue">
              <Sparkles className="w-6 h-6" />
            </div>
          </Link>
          <h1 className="font-display text-2xl font-bold neon-text">SmartFace AI</h1>
          <p className="text-white/40 text-sm mt-1">Secure Authentication Portal</p>
        </div>

        <Card className="border-blue-500/20">
          <CardHeader>
            <CardTitle>Sign In</CardTitle>
            <CardDescription>Access your attendance dashboard</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 mb-6">
              {[
                { id: 'admin', icon: Shield, label: 'Admin' },
                { id: 'teacher', icon: GraduationCap, label: 'Teacher' },
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border transition-all ${
                    role === r.id
                      ? 'border-blue-500/50 bg-blue-500/20 text-white neon-glow-blue'
                      : 'border-white/10 text-white/50 hover:bg-white/5'
                  }`}
                >
                  <r.icon className="w-4 h-4" />
                  {r.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@smartface.ai" required className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required className="mt-1.5" />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In'}
              </Button>
            </form>

            <Button variant="ghost" className="w-full mt-3 text-xs text-white/40" onClick={handleSeed}>
              Initialize Demo Users
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
