import { useState, useCallback } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router'
import NavigationHeader from './components/NavigationHeader'
import LoadingScreen from './components/LoadingScreen'
import HomePage from './pages/HomePage'
import MyShelf from './pages/MyShelf'
import Library from './pages/Library'
import NovelDetails from './pages/NovelDetails'
import Reader from './pages/Reader'
import PublishDashboard from './pages/PublishDashboard'
import Login from './pages/Login'
import Profile from './pages/Profile'
import WorldMap from './pages/WorldMap'
import CompanionSanctum from './pages/CompanionSanctum'
import NotFound from './pages/NotFound'
import RouteErrorBoundary from './components/RouteErrorBoundary'
import { StoryPortalTransitionProvider } from './components/ui/StoryPortalTransition'
import HiddenSecrets from './components/ui/HiddenSecrets'

export default function App() {
  const [loaded, setLoaded] = useState(true)
  const location = useLocation()

  const handleLoadComplete = useCallback(() => {
    setLoaded(true)
  }, [])

  return (
    <StoryPortalTransitionProvider>
      {!loaded && <LoadingScreen onComplete={handleLoadComplete} />}
      
      <HiddenSecrets />

      <RouteErrorBoundary resetKey={location.pathname}>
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
          <Route path="/shelf" element={<MyShelf />} />
          <Route path="/library" element={<Library />} />
          <Route path="/novel/:id" element={<NovelDetails />} />
          <Route path="/read/:chapterId" element={<Reader />} />
          <Route path="/publish" element={<PublishDashboard />} />
          <Route path="/map" element={<WorldMap />} />
          <Route path="/world-map" element={<WorldMap />} />
          <Route path="/sanctum" element={<CompanionSanctum />} />

          {/* Legacy Playground Redirects */}
          <Route path="/playground" element={<Navigate to="/shelf" replace />} />
          <Route path="/playground/*" element={<Navigate to="/shelf" replace />} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </RouteErrorBoundary>
    </StoryPortalTransitionProvider>
  )
}
