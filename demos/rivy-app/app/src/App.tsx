import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Toast } from './ui'
import { Login, Overview, PhoneLogin, Splash, Welcome } from './pages/Auth'
import Home from './pages/Home'
import { Address, BankStatement, Plan, Quote, Review, Submitted, UploadStatement } from './pages/Loan'

function NotFound() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-white px-8 text-center">
      <div>
        <p className="text-[24px] leading-[28px] font-semibold text-ink">This screen isn’t in the demo</p>
        <Link to="/home" className="mt-4 inline-block text-[14px] font-medium text-g900 underline underline-offset-[3px]">
          Back to Home
        </Link>
      </div>
    </div>
  )
}

export default function App() {
  const location = useLocation()
  const { pathname } = location
  return (
    <div className="shell" id="shell">
      {/* keyed by path so each screen enters with its own short transition */}
      <Routes location={location} key={pathname.startsWith('/loan/submitted') || pathname.startsWith('/loan/progress') ? 'submitted' : pathname}>
        <Route path="/" element={<Splash />} />
        <Route path="/overview" element={<Overview />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/login/phone" element={<PhoneLogin />} />
        <Route path="/home" element={<Home />} />
        <Route path="/loan" element={<Navigate to="/loan/quote" replace />} />
        <Route path="/loan/quote" element={<Quote />} />
        <Route path="/loan/plan" element={<Plan />} />
        <Route path="/loan/bank-statement" element={<BankStatement />} />
        <Route path="/loan/bank-statement/upload" element={<UploadStatement />} />
        <Route path="/loan/address" element={<Address />} />
        <Route path="/loan/review" element={<Review />} />
        <Route path="/loan/submitted" element={<Submitted />} />
        <Route path="/loan/progress" element={<Submitted progress />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toast />
    </div>
  )
}
