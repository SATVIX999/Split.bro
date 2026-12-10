export default function Contact() {
  const contacts = [
    {
      name: 'Satvik Sharma',
      role: 'Team Leader',
      email: 'satvik2972.beai24@chitkara.edu.in',
      phone: '6284741059',
    },
    {
      name: 'Mayur Mittal',
      role: 'Team Member',
      email: 'mayur3231.beai24@chitkara.edu.in',
      phone: '8708520979',
    },
    {
      name: 'Shriya Kathuria',
      role: 'Team Member',
      email: 'shriya2888.beai24@chitkara.edu.in',
      phone: '9417422968',
    },
  ];

  return (
    <div className="space-y-10">
      <section className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
          CONTACT US
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">
          We&apos;d love to hear from you.
        </h1>
        <p className="text-sm sm:text-base text-slate-400 mt-3">
          Have a question, suggestion or feedback about Split Bro? Reach out to our team.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {contacts.map((person) => (
          <div key={person.email} className="glass-card rounded-2xl p-6 space-y-3">
            <div className="h-11 w-11 rounded-xl bg-sky-400/15 text-sky-400 flex items-center justify-center">
              <i className="fa-solid fa-user" />
            </div>
            <div>
              <h3 className="text-lg font-bold">{person.name}</h3>
              <p className="text-xs text-sky-400">{person.role}</p>
            </div>
            <div className="space-y-2 pt-2 text-xs text-slate-300">
              <a
                href={`mailto:${person.email}`}
                className="flex items-center gap-2 hover:text-sky-400 break-all"
              >
                <i className="fa-solid fa-envelope text-slate-500" />
                {person.email}
              </a>
              <a href={`tel:${person.phone}`} className="flex items-center gap-2 hover:text-sky-400">
                <i className="fa-solid fa-phone text-slate-500" />
                {person.phone}
              </a>
            </div>
          </div>
        ))}
      </section>

      <section className="glass-card rounded-2xl p-6 flex items-center gap-4 max-w-md mx-auto">
        <div className="h-11 w-11 rounded-xl bg-violet-400/15 text-violet-400 flex items-center justify-center shrink-0">
          <i className="fa-solid fa-location-dot" />
        </div>
        <div>
          <h2 className="text-base font-bold">Our Location</h2>
          <p className="text-sm text-slate-400">Chitkara University</p>
        </div>
      </section>
    </div>
  );
}
