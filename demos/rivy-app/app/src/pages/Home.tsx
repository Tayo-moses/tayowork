import { useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../state'
import { Ico, Primary, RingIcon, Secondary, Sheet, Svg, type IcoName } from '../ui'
import avatar from '../assets/img/avatar.png'

const today = () => new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', '')

const transactions = [
  { date: 'August 31 2026', rows: [{ title: 'Repayment', sub: 'Loan Repayment', amount: '₦25,000.00', status: 'Success' }] },
  {
    date: 'August 31 2026',
    rows: [
      { title: 'Wallet', sub: 'Wallet Funding', amount: '₦25,000.00', status: 'Failed' },
      { title: 'Repayment', sub: 'Loan Repayment', amount: '₦25,000.00', status: 'Success' },
    ],
  },
]

export default function Home() {
  const navigate = useNavigate()
  const location = useLocation()
  const { toast, locationAsked, setLocationAsked, resetLoan, loan } = useApp()
  const [hidden, setHidden] = useState(false)
  // The location sheet shows once, right after logging in. Neither button asks the browser for a location.
  const [sheet, setSheet] = useState(() => Boolean((location.state as { fromLogin?: boolean } | null)?.fromLogin) && !locationAsked)
  const closeSheet = () => {
    setSheet(false)
    setLocationAsked(true)
  }

  const apply = () => {
    if (loan.applicationId) resetLoan() // a finished application: start a fresh one
    navigate('/loan/quote')
  }
  const soon = (what: string) => () => toast(`${what} isn’t in this demo`)

  return (
    <div className="absolute inset-0 flex flex-col bg-page anim-screen">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain no-scrollbar">
        {/* Greeting */}
        <div className="sticky top-0 z-10 flex items-center gap-3 bg-page px-4 pt-[15px] pb-3">
          <img src={avatar} alt="" width={40} height={40} className="size-10 rounded-full object-cover" />
          <div className="min-w-0 flex-1">
            <p className="text-[24px] leading-[28px] font-semibold text-g900">Welcome Back!</p>
            <p className="text-[12px] leading-[16px] text-g900">{today()}</p>
          </div>
          <button type="button" onClick={soon('Messages')} aria-label="Messages" className="shrink-0">
            <Svg name="msg_btn" size={40} />
          </button>
        </div>

        {/* Balance */}
        <div className="px-4 pt-3 pb-4">
          <div className="rounded-[16px] bg-ink px-6 pt-9 pb-6 text-center">
            <p className="text-[14px] leading-[18px] font-medium text-mint-100/50">TOTAL LOAN BALANCE</p>
            <div className="mt-2 flex items-center justify-center gap-2">
              <p className="text-[48px] leading-[40px] font-bold tnum" aria-label={hidden ? 'Balance hidden' : '₦0.00'}>
                {hidden ? (
                  <span className="text-white">₦••••</span>
                ) : (
                  <>
                    <span className="text-white">₦0.</span>
                    <span className="text-white/45">00</span>
                  </>
                )}
              </p>
              <button type="button" onClick={() => setHidden((h) => !h)} aria-label={hidden ? 'Show balance' : 'Hide balance'} className="-m-2 p-2">
                <Ico name={hidden ? 'eye' : 'eyeOff'} size={20} color="#f4fff1" />
              </button>
            </div>
            <div className="mt-[30px] flex justify-center gap-2">
              <button type="button" onClick={apply} className="flex h-12 items-center gap-1.5 rounded-full bg-mint px-[18px] text-[16px] leading-[18px] font-medium text-ink active:brightness-95">
                <Svg name="wallet" size={14} />
                Apply for a solar loan
              </button>
              <button type="button" onClick={soon('Loan history')} className="flex h-12 items-center gap-1.5 rounded-full bg-page px-[18px] text-[16px] leading-[18px] font-medium text-ink">
                <Svg name="file_sm" size={14} />
                History
              </button>
            </div>
          </div>
        </div>

        {/* Profile completion */}
        <div className="px-4 pt-4 pb-4">
          <button type="button" onClick={soon('Profile setup')} className="block w-full rounded-[12px] border border-b-[3px] border-ok bg-page p-4 text-left">
            <span className="flex items-start gap-1.5">
              <span className="min-w-0 flex-1">
                <span className="block text-[20px] leading-[1.2] font-medium text-ink">Finish setting up your profile</span>
                <span className="mt-1.5 block text-[14px] leading-[16px] text-g600">Complete your profile for the full experience.</span>
              </span>
              <span className="grid size-6 shrink-0 place-items-center rounded-[5px] border border-ok">
                <Ico name="chevronRight" size={16} color="#039855" stroke={2.2} />
              </span>
            </span>
            <span className="mt-3.5 flex items-center gap-3">
              <span className="h-2 flex-1 rounded-full bg-[#d1fadf]">
                <span className="block h-2 w-1/2 rounded-full bg-ok" />
              </span>
              <span className="text-[14px] leading-[20px] font-medium text-ink">50%</span>
            </span>
          </button>
        </div>

        {/* Get Loans / Buy Solar */}
        <div className="grid grid-cols-2 gap-4 p-4">
          <ActionCard bg="bg-sky" tile="tile_loans" title="Get Loans" body="Finance solar with monthly repayments" onClick={apply} />
          <ActionCard bg="bg-coral" tile="tile_solar" title="Buy Solar" body="Shop panels, Inverters, batteries & bundles" light onClick={soon('The storefront')} />
        </div>

        {/* Calculator */}
        <div className="p-4">
          <div className="flex gap-3 rounded-[12px] border border-b-[3px] border-ink bg-page p-4">
            <div className="min-w-0 flex-1">
              <p className="text-[20px] leading-[1.2] font-medium text-ink">Energy Loan Calculator</p>
              <p className="mt-3.5 text-[14px] leading-[17px] text-ink">
                Fridge, fans, TV &amp; lights — <strong className="font-semibold">24/7 power within your budget.</strong>
              </p>
              <button type="button" onClick={soon('The energy loan calculator')} className="mt-[18px] flex h-[34px] items-center rounded-[12px] bg-[#050505] px-3 text-[14px] leading-[18px] font-medium text-page">
                Calculate your options
              </button>
            </div>
            <Svg name="illus_calculator" w={95} h={106} className="mt-1.5 shrink-0" />
          </div>
        </div>

        {/* Recent transactions */}
        <div className="px-5 pt-4 pb-6">
          <div className="flex items-center justify-between">
            <p className="text-[20px] leading-[1.2] font-medium text-ink">Recent Transactions</p>
            <button type="button" onClick={soon('Transactions')} className="flex items-center gap-2 text-[14px] leading-[18px] font-medium text-ink">
              See all
              <Ico name="arrowRight" size={14} color="#0e2316" stroke={1.6} />
            </button>
          </div>
          {transactions.map((g, gi) => (
            <div key={gi} className="mt-4">
              <p className="text-[12px] leading-[16px] text-g500">{g.date}</p>
              <div className="mt-2.5">
                {g.rows.map((r, ri) => (
                  <button type="button" key={ri} onClick={soon('Transaction details')} className="flex w-full items-center gap-3 py-2 text-left">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#e7f2e5]">
                      <Ico name="receipt" size={16} color="#0e2316" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] leading-[18px] font-semibold text-ink">{r.title}</span>
                      <span className="block text-[12px] leading-[16px] text-g500">{r.sub}</span>
                    </span>
                    <span className="text-right">
                      <span className="block text-[14px] leading-[18px] font-semibold text-ink tnum">{r.amount}</span>
                      <span className={`block text-[12px] leading-[16px] ${r.status === 'Success' ? 'text-ok' : 'text-danger'}`}>{r.status}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <BottomNav onOther={(what) => toast(`${what} isn’t in this demo`)} />

      <Sheet open={sheet} onClose={closeSheet} label="Use your location">
        <div className="px-4 pt-[67px]">
          <RingIcon tone="mint">
            <Ico name="pin" size={31} color="#101828" stroke={2} />
          </RingIcon>
          <h2 className="mt-4 text-center text-[24px] leading-[28px] font-semibold text-g900">Use your location</h2>
          <p className="mx-auto mt-2 max-w-[340px] text-center text-[16px] leading-[20px] text-g600">Help us identify your installation area and provide more relevant solar estimates.</p>

          <div className="mt-7 rounded-[16px] border border-cyan-200 bg-cyan-25 p-4">
            <Reason icon={<Svg name="tile_sun" size={30} />} title="More relevant solar estimates" body="Your location helps us provide more accurate solar estimates." />
            <hr className="my-3 border-g100" />
            <Reason icon={<IconTile name="map" />} title="Identify your installation area" body="We use your location to identify your solar installation area." />
            <hr className="my-3 border-g100" />
            <Reason icon={<IconTile name="shield" />} title="You're in control" body="Sharing your location is entirely up to you." />
          </div>

          <div className="mt-[37px] flex gap-[11px]">
            <Secondary onClick={closeSheet} className="!h-12">
              Don't allow
            </Secondary>
            <Primary onClick={closeSheet} className="!h-12">
              Allow
            </Primary>
          </div>
        </div>
      </Sheet>
    </div>
  )
}

function IconTile({ name }: { name: IcoName }) {
  return (
    <span className="grid size-[30px] place-items-center rounded-[8px] bg-cyan-100">
      <Ico name={name} size={14} color="#101828" stroke={1.5} />
    </span>
  )
}

function Reason({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <div className="flex gap-3">
      <span className="shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-[16px] leading-[18px] font-semibold text-g900">{title}</p>
        <p className="mt-1 text-[15px] leading-[18px] text-g600">{body}</p>
      </div>
    </div>
  )
}

function ActionCard({ bg, tile, title, body, light, onClick }: { bg: string; tile: string; title: string; body: string; light?: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`flex h-[164px] flex-col justify-between rounded-[16px] border border-b-[3px] border-ink p-4 text-left ${bg}`}>
      <Svg name={tile} size={48} />
      <span className={light ? 'text-white' : 'text-ink'}>
        <span className="block text-[20px] leading-[1.2] font-medium">{title}</span>
        <span className="mt-2 block text-[14px] leading-[18px]">{body}</span>
      </span>
    </button>
  )
}

function BottomNav({ onOther }: { onOther: (what: string) => void }) {
  const items = [
    { icon: 'nav_loans', label: 'Loans', what: 'The Loans tab' },
    { icon: 'nav_store', label: 'Storefront', what: 'The storefront' },
    { icon: 'nav_more', label: 'More', what: 'The More tab' },
  ]
  return (
    <nav className="grid h-[74px] shrink-0 grid-cols-4 bg-page shadow-[0_-1px_0_rgba(14,35,22,0.06)]" aria-label="Main">
      <span className="flex flex-col items-center gap-1 bg-ink pt-3" aria-current="page">
        <Svg name="nav_home" size={30} />
        <span className="text-[12px] leading-[16px] font-medium text-white">Home</span>
      </span>
      {items.map((it) => (
        <button key={it.label} type="button" onClick={() => onOther(it.what)} className="flex flex-col items-center gap-1 pt-3">
          <Svg name={it.icon} size={30} />
          <span className="text-[12px] leading-[16px] text-ink">{it.label}</span>
        </button>
      ))}
    </nav>
  )
}
