import { useState, useCallback } from 'react'
import { Routes, Route } from 'react-router'
import NavigationHeader from './components/NavigationHeader'
import LoadingScreen from './components/LoadingScreen'
import HomePage from './pages/HomePage'
import PlaygroundLayout from './pages/playground/PlaygroundLayout'
import RealmForge from './pages/playground/RealmForge'
import StoryTavern from './pages/playground/StoryTavern'
import VisionCanvas from './pages/playground/VisionCanvas'
import Library from './pages/Library'
import NovelDetails from './pages/NovelDetails'
import Reader from './pages/Reader'
import PublishDashboard from './pages/PublishDashboard'
import Login from './pages/Login'
import Profile from './pages/Profile'
import WorldMap from './pages/WorldMap'
import CompanionSanctum from './pages/CompanionSanctum'
import { StoryPortalTransitionProvider } from './components/ui/StoryPortalTransition'
import HiddenSecrets from './components/ui/HiddenSecrets'

export default function App() {
  const [loaded, setLoaded] = useState(true)

  const handleLoadComplete = useCallback(() => {
    setLoaded(true)
  }, [])

  return (
    <StoryPortalTransitionProvider>
      {!loaded && <LoadingScreen onComplete={handleLoadComplete} />}
      
      <HiddenSecrets />

      <Routes>

        {/* Landing page */}
        <Route
          path="/"
          element={
            <>
              <NavigationHeader />
              <HomePage />
            </>
          }
        />

        {/* Novel Platform Pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/library" element={<Library />} />
        <Route path="/novel/:id" element={<NovelDetails />} />
        <Route path="/read/:chapterId" element={<Reader />} />
        <Route path="/publish" element={<PublishDashboard />} />
        <Route path="/map" element={<WorldMap />} />
        <Route path="/world-map" element={<WorldMap />} />
        <Route path="/sanctum" element={<CompanionSanctum />} />

        {/* Playground pages (Hidden from nav but kept for future) */}
        <Route path="/playground" element={<PlaygroundLayout />}>
          <Route index element={<RealmForge />} />
          <Route path="forge" element={<RealmForge />} />
          <Route path="tavern" element={<StoryTavern />} />
          <Route path="vision" element={<VisionCanvas />} />
        </Route>
      </Routes>
    </StoryPortalTransitionProvider>
  )
}

