export default function About() {
  const team = [
    {
      name: 'Satvik Sharma',
      role: 'Team Leader',
      desc: 'Contributed to the overall planning, coordination and frontend UI/UX of Split Bro.',
      initial: 'S',
    },
    {
      name: 'Mayur Mittal',
      role: 'Team Member',
      desc: 'Contributed to the backend architecture, Express REST APIs, MongoDB Atlas, and React integration.',
      initial: 'M',
    },
    {
      name: 'Shriya Kathuria',
      role: 'Team Member',
      desc: 'Contributed to the design, expense history, settlement logic and project documentation.',
      initial: 'Sh',
    },
  ];

  return (
    <div className="space-y-10">
      <section className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
          ABOUT SPLIT BRO
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">
          Making shared expenses simpler.
        </h1>
        <p className="text-sm sm:text-base text-slate-400 mt-3">
          Split Bro helps friends, roommates and groups manage shared expenses, understand who
          owes what, and settle payments with minimum transactions.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-7">
          <div className="h-11 w-11 rounded-xl bg-sky-400/15 text-sky-400 flex items-center justify-center text-lg mb-4">
            <i className="fa-solid fa-lightbulb" />
          </div>
          <h2 className="text-xl font-bold mb-2">Our Idea</h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Managing group expenses can become confusing when different people pay at different
            times. Split Bro brings expense tracking, splitting and greedy debt simplification into
            one full-stack MERN application.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-7">
          <div className="h-11 w-11 rounded-xl bg-violet-400/15 text-violet-400 flex items-center justify-center text-lg mb-4">
            <i className="fa-solid fa-bullseye" />
          </div>
          <h2 className="text-xl font-bold mb-2">Our Goal</h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Provide a fast, secure, responsive platform backed by React, Vite, Express.js, JWT
            authentication, and MongoDB Atlas.
          </p>
        </div>
      </section>

      <section className="space-y-6">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
            OUR TEAM
          </span>
          <h2 className="text-2xl font-bold mt-1">Built Together</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {team.map((member) => (
            <div key={member.name} className="glass-card rounded-2xl p-6 text-center">
              <div className="h-14 w-14 mx-auto rounded-full bg-sky-400/15 text-sky-400 font-bold text-lg flex items-center justify-center mb-4">
                {member.initial}
              </div>
              <h3 className="text-lg font-bold">{member.name}</h3>
              <span className="text-xs text-sky-400 font-medium">{member.role}</span>
              <p className="text-xs text-slate-400 mt-3 leading-relaxed">{member.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
