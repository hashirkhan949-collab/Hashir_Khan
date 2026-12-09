export default function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-[1400px] px-4 pb-24 pt-32 sm:px-8">
      <p className="text-xs uppercase tracking-[0.3em] text-amber">End of timeline</p>
      <h2 className="mt-3 font-serif text-6xl italic sm:text-8xl">Let&apos;s make it move.</h2>

      <div className="mt-12 grid gap-12 sm:grid-cols-2">
        <div className="space-y-4 text-sm text-mute">
          <p>
            Hashir Ahmed Khan is a motion graphic designer who also works in UI/UX and game design.
            Available for freelance projects.
          </p>
          <p>
            Brands: <span className="text-paper">MINDAQUA</span> · <span className="text-paper">TECHVENTER</span>
          </p>
        </div>

        {/* TODO: wire to a backend (old site used a Resend function at /api/contact) */}
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          {['Name', 'Email'].map((l) => (
            <label key={l} className="block text-[11px] uppercase tracking-widest text-mute">
              {l}
              <input className="mt-1 w-full border-b border-line bg-transparent py-2 text-sm text-paper outline-none focus:border-amber" />
            </label>
          ))}
          <label className="block text-[11px] uppercase tracking-widest text-mute">
            Project
            <textarea rows={4} className="mt-1 w-full border-b border-line bg-transparent py-2 text-sm text-paper outline-none focus:border-amber" />
          </label>
          <button className="bg-amber px-6 py-3 text-xs font-medium uppercase tracking-widest text-ink transition-transform hover:-translate-y-0.5">
            Render message →
          </button>
        </form>
      </div>

      <p className="mt-24 text-[11px] uppercase tracking-widest text-mute">© {new Date().getFullYear()} Hashir Ahmed Khan</p>
    </section>
  )
}
