import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, GraduationCap, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { LightBackground } from '@/components/effects/LightBackground';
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

  useEffect(() => {
    setEmail('');
    setPassword('');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email.trim(), password, role);
      toast.success('Welcome back!', { description: `Logged in as ${role}` });
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen animated-gradient flex items-center justify-center p-4">
      <LightBackground />

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center neon-glow-blue">
              <Sparkles className="w-6 h-6" />
            </div>
          </Link>
          <h1 className="font-display text-2xl font-bold neon-text">SmartFace AI</h1>
          <p className="text-white/40 text-sm mt-1">Authorized access only</p>
        </div>

        <Card className="border-blue-500/20">
          <CardHeader>
            <CardTitle>Sign In</CardTitle>
            <CardDescription>Use your registered admin or teacher account</CardDescription>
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

            <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
              <div>
                <Label htmlFor="sf-login-email">Email</Label>
                <Input
                  id="sf-login-email"
                  name="sf-login-email"
                  type="text"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  required
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="sf-login-pass">Password</Label>
                <Input
                  id="sf-login-pass"
                  name="sf-login-pass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="new-password"
                  readOnly
                  onFocus={(e) => e.target.removeAttribute('readonly')}
                  className="mt-1.5"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
