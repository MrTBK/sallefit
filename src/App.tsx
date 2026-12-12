import { HashRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { AppStoreProvider, useApp } from './store/AppStore'
import { ToastProvider } from './components/Toast'
import { roleHome } from './lib/domain'
import { useSmoothScroll } from './lib/motion'
import { Landing } from './pages/Landing'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { MemberDashboard } from './pages/MemberDashboard'
import { Plans } from './pages/Plans'
import { PlanDetail } from './pages/PlanDetail'
import { SubscriptionStatus } from './pages/SubscriptionStatus'
import { Classes } from './pages/Classes'
import { ClassDetail } from './pages/ClassDetail'
import { MyReservations } from './pages/MyReservations'
import { MemberOccupancy } from './pages/MemberOccupancy'
import { StaffDashboard } from './pages/StaffDashboard'
import { Payments } from './pages/Payments'
import { StaffOccupancy } from './pages/StaffOccupancy'
import { StaffReservations } from './pages/StaffReservations'
import { NotFound } from './pages/NotFound'

function RequireRole({ role }: { role: 'member' | 'staff' }) {
  const { user } = useApp()
  const location = useLocation()

  if (!user) {
    const next = encodeURIComponent(location.pathname)
    return <Navigate to={`/login?next=${next}`} replace />
  }
  if (user.role !== role) {
    return <Navigate to={roleHome(user.role)} replace />
  }
  return <Outlet />
}

export default function App() {
  useSmoothScroll()

  return (
    <HashRouter>
      <AppStoreProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route element={<RequireRole role="member" />}>
              <Route element={<AppShell />}>
                <Route path="/member" element={<MemberDashboard />} />
                <Route path="/member/plans" element={<Plans />} />
                <Route path="/member/plans/:planId" element={<PlanDetail />} />
                <Route path="/member/subscription" element={<SubscriptionStatus />} />
                <Route path="/member/classes" element={<Classes />} />
                <Route path="/member/classes/:classId" element={<ClassDetail />} />
                <Route path="/member/reservations" element={<MyReservations />} />
                <Route path="/member/occupancy" element={<MemberOccupancy />} />
              </Route>
            </Route>

            <Route element={<RequireRole role="staff" />}>
              <Route element={<AppShell />}>
                <Route path="/staff" element={<StaffDashboard />} />
                <Route path="/staff/payments" element={<Payments />} />
                <Route path="/staff/occupancy" element={<StaffOccupancy />} />
                <Route path="/staff/reservations" element={<StaffReservations />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </ToastProvider>
      </AppStoreProvider>
    </HashRouter>
  )
}
