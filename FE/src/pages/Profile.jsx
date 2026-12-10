import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AlertBanner from '../components/AlertBanner';

export default function Profile() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [upiId, setUpiId] = useState(user?.upiId || '');
  const [bio, setBio] = useState(user?.bio || '');

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setUpiId(user.upiId || '');
      setBio(user.bio || '');
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (phone.trim() && !/^[0-9]{10}$/.test(phone.trim())) {
      setError('Phone number must contain 10 digits.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        upiId: upiId.trim(),
        bio: bio.trim(),
      });
      setEditing(false);
      setSuccess('Profile updated in MongoDB successfully.');
    } catch (err) {
      setError(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
            ACCOUNT SETTINGS
          </span>
          <h1 className="text-3xl font-extrabold mt-1">My Profile</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your personal details, UPI ID, and account info.
          </p>
        </div>

        <Link
          to="/dashboard"
          className="text-xs font-medium px-3.5 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-slate-200 transition"
        >
          &larr; Back to Dashboard
        </Link>
      </div>

      <section className="glass-card rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6">
        <div className="flex items-center gap-4 border-b border-white/10 pb-5">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 text-[#07111f] text-2xl font-extrabold flex items-center justify-center">
            {(user?.name || 'U').charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold">{user?.name}</h2>
            <span className="text-xs font-mono text-sky-400">{user?.userId}</span>
          </div>
        </div>

        <AlertBanner type="error" message={error} onDismiss={() => setError('')} />
        <AlertBanner type="success" message={success} onDismiss={() => setSuccess('')} />

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="profName" className="block text-xs font-medium text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                id="profName"
                type="text"
                value={name}
                disabled={!editing}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-white/10 px-4 py-2.5 text-sm text-slate-100 disabled:opacity-60 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="profUserId" className="block text-xs font-medium text-slate-300 mb-1.5">
                User ID (Locked)
              </label>
              <input
                id="profUserId"
                type="text"
                value={user?.userId || ''}
                disabled
                className="w-full rounded-xl bg-slate-950 border border-white/5 px-4 py-2.5 text-sm font-mono text-slate-400 opacity-75"
              />
            </div>

            <div>
              <label htmlFor="profEmail" className="block text-xs font-medium text-slate-300 mb-1.5">
                Email Address (Locked)
              </label>
              <input
                id="profEmail"
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full rounded-xl bg-slate-950 border border-white/5 px-4 py-2.5 text-sm text-slate-400 opacity-75"
              />
            </div>

            <div>
              <label htmlFor="profPhone" className="block text-xs font-medium text-slate-300 mb-1.5">
                Phone Number
              </label>
              <input
                id="profPhone"
                type="tel"
                maxLength={10}
                value={phone}
                disabled={!editing}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full rounded-xl bg-slate-900 border border-white/10 px-4 py-2.5 text-sm text-slate-100 disabled:opacity-60 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="profUpi" className="block text-xs font-medium text-slate-300 mb-1.5">
                UPI ID
              </label>
              <input
                id="profUpi"
                type="text"
                value={upiId}
                disabled={!editing}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="e.g., mayur@okaxis"
                className="w-full rounded-xl bg-slate-900 border border-white/10 px-4 py-2.5 text-sm text-slate-100 disabled:opacity-60 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="profBio" className="block text-xs font-medium text-slate-300 mb-1.5">
                Bio
              </label>
              <input
                id="profBio"
                type="text"
                value={bio}
                disabled={!editing}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Short bio"
                className="w-full rounded-xl bg-slate-900 border border-white/10 px-4 py-2.5 text-sm text-slate-100 disabled:opacity-60 focus:border-sky-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            {!editing ? (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-[#07111f] font-semibold text-sm px-5 py-2.5 transition"
              >
                <i className="fa-solid fa-pen" /> Edit Profile
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setName(user?.name || '');
                    setPhone(user?.phone || '');
                    setUpiId(user?.upiId || '');
                    setBio(user?.bio || '');
                  }}
                  className="rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-semibold text-sm px-5 py-2.5 transition"
                >
                  <i className="fa-solid fa-check" /> {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}
