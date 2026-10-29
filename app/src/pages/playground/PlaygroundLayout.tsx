import { NavLink, Outlet, Link } from 'react-router'
import { Sparkles, BookOpen, Image as ImageIcon, ArrowLeft } from 'lucide-react'
import NavigationHeader from '../../components/NavigationHeader'

export default function PlaygroundLayout() {
  const tabs = [
    { to: '/playground', end: true, label: 'Realm Forge', icon: Sparkles },
    { to: '/playground/tavern', end: false, label: 'Story Tavern', icon: BookOpen },
    { to: '/playground/vision', end: false, label: 'Vision Canvas', icon: ImageIcon },
  ]

  return (
    <div className="min-h-screen w-full bg-[#050508] text-stone-white relative overflow-hidden flex flex-col">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_15%,rgba(15,20,35,0.4)_0%,rgba(5,5,8,1)_100%)] pointer-events-none" />

      <NavigationHeader />

      <main className="relative z-10 flex-1 max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-12 pt-28 pb-16 flex flex-col">
        {/* Header Breadcrumb */}
        <div className="flex items-center justify-between mb-6">
          <Link
            to="/library"
            className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-sand/60 hover:text-[#C8A24A] transition-colors"
          >
            <ArrowLeft size={14} /> Back to Archive
          </Link>
          <span className="font-mono text-[11px] text-[#C8A24A]/70 uppercase tracking-widest">
            AETHERIUS LABS // LIVING CHRONICLES
          </span>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center border-b border-stone-grey/15 mb-8">
          <div className="flex gap-4 sm:gap-8 overflow-x-auto pb-px">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  end={tab.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 pb-3 px-3 font-display text-xs uppercase tracking-[0.18em] border-b-2 transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#C8A24A] text-[#C8A24A]'
                        : 'border-transparent text-sand/50 hover:text-sand/90'
                    }`
                  }
                >
                  <Icon size={15} />
                  <span>{tab.label}</span>
                </NavLink>
              )
            })}
          </div>
        </div>

        {/* Outlet for Sub-pages */}
        <div className="flex-1 flex flex-col">
          <Outlet />
        </div>
      </main>
    </div>
  )
}