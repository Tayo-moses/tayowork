import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { HowItWorks } from './components/HowItWorks'
import { Earning } from './components/Earning'
import { Ecosystem } from './components/Ecosystem'
import { Reach } from './components/Reach'
import { JoinNetwork } from './components/JoinNetwork'
import { Faq } from './components/Faq'
import { Footer } from './components/Footer'
import { ToastProvider, useSectionFromUrl } from './lib'

export default function App() {
  useSectionFromUrl()
  return (
    <ToastProvider>
      <Header />
      <main>
        <Hero />
        <HowItWorks />
        <Earning />
        <Ecosystem />
        <Reach />
        {/* One dark run: desktop shows Join then the FAQ, the phone design puts the FAQ first */}
        <section className="tail" aria-label="Join the network and questions">
          <JoinNetwork />
          <Faq />
        </section>
      </main>
      <Footer />
    </ToastProvider>
  )
}
