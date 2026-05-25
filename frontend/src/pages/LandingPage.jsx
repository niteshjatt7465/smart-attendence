import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ScanFace, Brain, Shield, Zap } from 'lucide-react';
import { ParticleBackground } from '@/components/effects/ParticleBackground';
import { Button } from '@/components/ui/button';

const features = [
  { icon: ScanFace, title: 'AI Face Recognition', desc: 'Instant identity verification with neural networks' },
  { icon: Brain, title: 'Smart Analytics', desc: 'Real-time insights and predictive attendance trends' },
  { icon: Shield, title: 'Enterprise Security', desc: 'JWT auth, encrypted data, role-based access' },
  { icon: Zap, title: 'Real-Time Marking', desc: 'Automatic attendance with duplicate prevention' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen animated-gradient overflow-hidden">
      <ParticleBackground />

      <nav className="relative z-10 flex items-center justify-between px-6 lg:px-12 py-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 neon-glow-blue flex items-center justify-center font-display font-bold text-sm">
            SF
          </div>
          <span className="font-display font-bold text-lg neon-text">SmartFace AI</span>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <Link to="/login">
            <Button variant="glass">Sign In</Button>
          </Link>
        </motion.div>
      </nav>

      <section className="relative z-10 px-6 lg:px-12 pt-16 pb-24 text-center max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full glass-panel text-xs text-cyan-400 border border-cyan-500/30 mb-6">
            AI Powered • Next Generation Attendance
          </span>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold leading-tight mb-6">
            <span className="neon-text">SmartFace AI</span>
            <br />
            <span className="text-white/90">Face Recognition Attendance</span>
          </h1>
          <p className="text-lg text-white/50 max-w-2xl mx-auto mb-10">
            The premium AI-powered attendance management system. Futuristic interface, instant face matching, and cinematic experience built for the future.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/login">
              <Button size="lg" className="group">
                Get Started
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline">
                Admin / Teacher Login
              </Button>
            </Link>
          </div>
        </motion.div>

        <motion.div
          className="mt-20 relative mx-auto max-w-3xl"
          initial={{ opacity: 0, y: 60, rotateX: 10 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ delay: 0.3, duration: 1 }}
          style={{ perspective: '1200px' }}
        >
          <div className="glass-panel rounded-3xl p-2 neon-glow-purple float-3d">
            <div className="rounded-2xl bg-gradient-to-br from-[#0a0a12] to-[#1a1040] p-8 aspect-video flex items-center justify-center border border-white/10">
              <div className="text-center">
                <ScanFace className="w-20 h-20 mx-auto text-cyan-400 mb-4 pulse-ring" />
                <p className="font-display text-xl text-white/80">AI Neural Scan Active</p>
                <p className="text-sm text-white/40 mt-2">Real-time face detection & matching</p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="relative z-10 px-6 lg:px-12 py-20 max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              className="glass-panel rounded-2xl p-6 card-3d hover:border-blue-500/30 transition-all"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <f.icon className="w-10 h-10 text-blue-400 mb-4" />
              <h3 className="font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-white/50">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
