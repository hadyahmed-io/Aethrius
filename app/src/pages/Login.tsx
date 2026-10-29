import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useGoogleLogin } from '@react-oauth/google'
import { useAuth } from '../context/AuthContext'
import { ArrowLeft, Mail, Lock, Chrome } from 'lucide-react'

export default function Login() {
  const { login: contextLogin, devLogin } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const DEV_USERS = [
    { name: 'Veilmaster', email: 'veilmaster@aetherius.io' },
    { name: 'Loremistress', email: 'loremistress@aetherius.io' },
    { name: 'Silkroad', email: 'silkroad@aetherius.io' },
    { name: 'Deepdiver', email: 'deepdiver@aetherius.io' },
  ]

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        await contextLogin(tokenResponse.access_token)
        navigate('/') // Redirect to home on success
      } catch (err) {
        alert('Failed to login with Google. Please try again.')
      }
    },
    onError: (error) => console.log('Login Failed:', error)
  })

  const handleDevLogin = async (email: string, name: string) => {
    try {
      await devLogin(email, name)
      navigate('/')
    } catch (err) {
      alert('Failed to login. Please try again.')
    }
  }

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    const name = email.split('@')[0]
    try {
      await devLogin(email, name)
      navigate('/')
    } catch (err) {
      alert('Failed to login. Please try again.')
    }
  }

  return (
    <div className="min-h-screen w-full bg-void flex items-center justify-center relative overflow-hidden">
      {/* Dark Fantasy Background & Effects */}
      <div 
        className="absolute inset-0 z-0 opacity-20"
        style={{
          backgroundImage: 'url(/assets/death.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-void/80 via-void/90 to-void" />
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-emerald/20 to-transparent" />
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-emerald/20 to-transparent" />

      {/* Floating particles simulator (simple css approach) */}
      <div className="absolute top-1/4 left-1/4 w-48 h-48 sm:w-72 sm:h-72 lg:w-96 lg:h-96 bg-emerald/10 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-48 h-48 sm:w-72 sm:h-72 lg:w-96 lg:h-96 bg-[#7A3DF0]/10 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-[420px] p-5 sm:p-8 mx-4 rounded-2xl border border-stone-grey/20 bg-obsidian/80 backdrop-blur-xl shadow-2xl">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-stone-grey/10 hover:bg-stone-grey/20 transition-colors mb-6 group">
            <ArrowLeft size={20} className="text-sand group-hover:text-stone-white transition-colors" />
          </Link>
          <h1 className="font-display text-[22px] sm:text-[28px] uppercase tracking-[0.05em] text-stone-white mb-2">
            Enter the Realm
          </h1>
          <p className="font-body text-[14px] text-sand/80">
            Your epic saga awaits. Identify yourself to continue.
          </p>
        </div>

        {/* Google Login (Primary) */}
        <button
          onClick={() => googleLogin()}
          className="w-full flex items-center justify-center gap-3 bg-stone-white text-void py-3.5 px-4 rounded-xl font-body text-[14px] uppercase tracking-[0.1em] font-medium hover:bg-sand transition-colors duration-300 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] mb-4"
        >
          <Chrome size={18} />
          Login with Google
        </button>

        {/* Quick Dev Login */}
        <div className="space-y-2.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#C8A24A] text-center">
            Quick Dev Sign In
          </p>
          <div className="grid grid-cols-2 gap-2">
            {DEV_USERS.map((dUser) => (
              <button
                key={dUser.email}
                onClick={() => handleDevLogin(dUser.email, dUser.name)}
                className="py-2 px-2.5 rounded-lg border border-[#C8A24A]/20 bg-[#C8A24A]/5 text-[11px] font-mono text-[#C8A24A] hover:bg-[#C8A24A]/10 hover:border-[#C8A24A]/50 transition-all text-center truncate cursor-pointer"
                title={`Log in as ${dUser.name}`}
              >
                {dUser.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 my-6">
          <div className="h-[1px] flex-1 bg-stone-grey/20" />
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-stone-grey/50">Or use any email</span>
          <div className="h-[1px] flex-1 bg-stone-grey/20" />
        </div>

        {/* Traditional Login Form */}
        <form onSubmit={handleEmailLogin} className="flex flex-col gap-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Mail size={18} className="text-stone-grey/60" />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full bg-void/50 border border-stone-grey/20 rounded-xl py-3.5 pl-11 pr-4 font-body text-[14px] text-stone-white placeholder:text-stone-grey/50 focus:outline-none focus:border-emerald/50 focus:ring-1 focus:ring-emerald/50 transition-all"
              required
            />
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock size={18} className="text-stone-grey/60" />
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (Magic Word)"
              className="w-full bg-void/50 border border-stone-grey/20 rounded-xl py-3.5 pl-11 pr-4 font-body text-[14px] text-stone-white placeholder:text-stone-grey/50 focus:outline-none focus:border-emerald/50 focus:ring-1 focus:ring-emerald/50 transition-all"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full mt-2 py-3.5 rounded-xl border border-stone-grey/30 bg-transparent text-sand font-body text-[13px] uppercase tracking-[0.1em] hover:border-emerald hover:text-emerald hover:shadow-[0_0_15px_rgba(46,230,166,0.15)] transition-all duration-300"
          >
            Sign In
          </button>
        </form>
      </div>
    </div>
  )
}
