import { useState } from 'react';

const FAQS = [
  {
    q: 'What is Split Bro?',
    a: 'Split Bro is a full-stack MERN application that helps groups manage shared expenses, split costs fairly, and calculate the minimum number of transactions needed to settle everyone’s balance.',
  },
  {
    q: 'How do I create a group?',
    a: 'Go to the Groups page and click "Create New Group". A unique 6-character invite code is generated so friends can join the same group.',
  },
  {
    q: 'How can I join an existing group?',
    a: 'Click "Join Group" on the Groups page and enter the invite code shared by any member of that group.',
  },
  {
    q: 'How are expenses split?',
    a: 'Split Bro supports Equal splitting, Percentage-based splitting (validated to 100%), and Custom exact amounts matching the total bill.',
  },
  {
    q: 'What is the Settlement feature?',
    a: 'The Settlement engine calculates each member’s net balance and runs a greedy debt simplification algorithm to suggest the fewest possible payments.',
  },
  {
    q: 'Where is my data stored?',
    a: 'All users, groups, expenses, and settlements are stored securely in MongoDB Atlas via the Express.js REST API, with JWT tokens used for authenticated sessions.',
  },
];

export default function Faq() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <section className="text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
          HELP CENTER
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-slate-400 mt-2">
          Find quick answers about groups, expenses, splitting and settlements in Split Bro.
        </p>
      </section>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q} className="glass-card rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-base text-slate-100 hover:bg-white/5 transition"
              >
                <span>{item.q}</span>
                <i
                  className={`fa-solid ${
                    isOpen ? 'fa-minus text-sky-400' : 'fa-plus text-slate-400'
                  } text-xs`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 text-sm text-slate-400 leading-relaxed border-t border-white/5 pt-3">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
