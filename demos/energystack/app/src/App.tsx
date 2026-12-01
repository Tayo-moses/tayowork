import { useCallback, useEffect, useState } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { Footer, Header, SearchOverlay } from './components/Chrome'
import { useApp } from './state'
import { Toast } from './ui'
import Home from './pages/Home'
import Listing from './pages/Listing'
import Categories from './pages/Categories'
import Product from './pages/Product'
import { ApplyLayout, Delivery, Plan, Review, Submitted, Verification } from './pages/Apply'

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

function NotFound() {
  return (
    <div className="wrap py-24 text-center">
      <p className="font-dg text-[32px] font-semibold text-ink">This page isn’t in the demo</p>
      <Link to="/" className="mt-4 inline-block font-it text-[14px] font-medium underline text-ink">
        Back to Home
      </Link>
    </div>
  )
}

export default function App() {
  const { toastMsg } = useApp()
  const [search, setSearch] = useState(false)
  const openSearch = useCallback(() => setSearch(true), [])
  const closeSearch = useCallback(() => setSearch(false), [])
  const { pathname } = useLocation()
  const applying = pathname.startsWith('/apply')
  // On phones the product page and the financing flow have their own top bars (back button / step chip), as in the mobile frames
  const ownTopBar = applying || pathname.startsWith('/product/')

  return (
    <>
      <ScrollToTop />
      {/* The financing flow on phones has its own top bar (Back + step chip), as in the mobile frames */}
      <div className={ownTopBar ? 'max-lg:hidden' : 'contents'}>
        <Header onSearch={openSearch} />
      </div>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/solar-bundles" element={<Listing />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/product/:slug" element={<Product />} />
          <Route path="/apply" element={<ApplyLayout />}>
            <Route index element={<Delivery />} />
            <Route path="delivery" element={<Delivery />} />
            <Route path="plan" element={<Plan />} />
            <Route path="verification" element={<Verification />} />
            <Route path="review" element={<Review />} />
            <Route path="submitted" element={<Submitted />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!applying && <Footer />}
      {search && <SearchOverlay onClose={closeSearch} />}
      <Toast msg={toastMsg} />
    </>
  )
}
