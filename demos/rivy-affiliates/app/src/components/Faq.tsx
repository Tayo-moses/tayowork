import { useId, useState } from 'react'
import { PlusMinus } from '../icons'

// The design shows the questions only, and Rivy's site doesn't answer these ones (checked rivy.co, its FAQ and
// product pages). Rather than guess at Rivy's terms, each answer says it isn't part of the demo.
const QUESTIONS = [
  'Do I own the system, or is this a lease?',
  'What happens if I miss a payment?',
  'How long does installation take?',
  'What if I relocate before the plan ends?',
  'Is there any cost beyond the monthly installment?',
]
const ANSWER = 'The design shows the questions only, so the answers aren’t in this demo.'

export function Faq() {
  const [open, setOpen] = useState<number | null>(null)
  const base = useId().replace(/:/g, '')
  return (
    <div id="questions" className="faq">
      <h2 className="faq-title">Questions people ask before joining</h2>
      <div className="faq-card">
        <div className="faq-list">
          {QUESTIONS.map((q, i) => {
            const isOpen = open === i
            return (
              <div key={q} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
                <h3>
                  <button type="button" id={`${base}q${i}`} aria-expanded={isOpen} aria-controls={`${base}a${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                    <span>{q}</span>
                    <PlusMinus open={isOpen} className="faq-icon" />
                  </button>
                </h3>
                <div id={`${base}a${i}`} role="region" aria-labelledby={`${base}q${i}`} className="faq-a" inert={!isOpen}>
                  <div>
                    <p>{ANSWER}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
