import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useGroups } from '../context/GroupContext';
import GroupCard from '../components/GroupCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import Modal from '../components/Modal';

const GROUP_CATEGORIES = ['Trip', 'Home', 'Couple', 'Project', 'Other'];

export default function Groups() {
  const { user } = useAuth();
  const {
    groups,
    selectedGroupId,
    loading,
    error: contextError,
    selectGroup,
    createGroup,
    joinGroup,
    deleteGroup,
  } = useGroups();

  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Create Group Modal State
  const [createOpen, setCreateOpen] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [category, setCategory] = useState('Trip');
  const [description, setDescription] = useState('');
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [userResults, setUserResults] = useState([]);
  const [addedMembers, setAddedMembers] = useState([]);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  // Join Group Modal State
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState('');

  const handleUserSearch = async (query) => {
    setUserSearchTerm(query);
    if (!query.trim()) {
      setUserResults([]);
      return;
    }
    try {
      const { data } = await api.get(`/api/users/search?q=${encodeURIComponent(query.trim())}`);
      const list = (data?.users || []).filter(
        (u) =>
          u.userId !== user?.userId &&
          !addedMembers.some((m) => m.userId === u.userId)
      );
      setUserResults(list);
    } catch {
      setUserResults([]);
    }
  };

  const addRegisteredMember = (u) => {
    setAddedMembers((prev) => [
      ...prev,
      { memberId: u.userId, userId: u.userId, name: u.name, type: 'registered' },
    ]);
    setUserSearchTerm('');
    setUserResults([]);
  };

  const removeAddedMember = (memberId) => {
    setAddedMembers((prev) => prev.filter((m) => m.memberId !== memberId));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setCreateError('');
    if (groupName.trim().length < 2) {
      setCreateError('Group name must be at least 2 characters.');
      return;
    }

    setCreating(true);
    try {
      const created = await createGroup({
        groupName: groupName.trim(),
        category,
        description: description.trim(),
        members: addedMembers,
      });
      setCreateOpen(false);
      setGroupName('');
      setDescription('');
      setCategory('Trip');
      setAddedMembers([]);
      setFeedback({
        type: 'success',
        message: `Group "${created.groupName}" created! Invite code: ${created.groupCode}`,
      });
    } catch (err) {
      setCreateError(err.message || 'Failed to create group.');
    } finally {
      setCreating(false);
    }
  };

  const handleJoinSubmit = async (e) => {
    e.preventDefault();
    setJoinError('');
    if (!joinCode.trim()) {
      setJoinError('Please enter a valid 6-character group code.');
      return;
    }

    setJoining(true);
    try {
      const res = await joinGroup(joinCode.trim());
      setJoinOpen(false);
      setJoinCode('');
      setFeedback({
        type: 'success',
        message: res?.message || 'Joined group successfully!',
      });
    } catch (err) {
      setJoinError(err.message || 'Could not join group with this code.');
    } finally {
      setJoining(false);
    }
  };

  const handleDeleteGroup = async (groupId, name) => {
    if (!window.confirm(`Delete "${name}" and all its expenses & settlements?`)) return;
    try {
      await deleteGroup(groupId);
      setFeedback({ type: 'info', message: `Group "${name}" deleted.` });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Could not delete group.' });
    }
  };

  const filteredGroups = groups.filter((g) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      String(g.groupName || '').toLowerCase().includes(q) ||
      String(g.groupCode || '').toLowerCase().includes(q) ||
      String(g.category || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
            YOUR EXPENSE GROUPS
          </span>
          <h1 className="text-3xl font-extrabold mt-1">My Groups</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage trips, events, roommates and shared expenses in one place.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setJoinError('');
              setJoinOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-slate-100 font-medium text-sm px-4 py-2.5 transition"
          >
            <i className="fa-solid fa-link text-sky-400" />
            Join Group
          </button>
          <button
            type="button"
            onClick={() => {
              setCreateError('');
              setCreateOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-[#07111f] font-semibold text-sm px-5 py-2.5 transition"
          >
            <i className="fa-solid fa-plus" />
            Create New Group
          </button>
        </div>
      </div>

      <AlertBanner
        type={feedback.type || 'error'}
        message={feedback.message || contextError}
        onDismiss={() => setFeedback({ type: '', message: '' })}
      />

      {/* Search Bar */}
      <div className="relative max-w-md">
        <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search groups by name, code, or category..."
          className="w-full rounded-xl bg-slate-900/80 border border-white/10 pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-400 focus:outline-none"
        />
      </div>

      {/* Groups Grid */}
      {loading ? (
        <LoadingSpinner message="Loading your groups..." />
      ) : filteredGroups.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center">
          <i className="fa-solid fa-users text-4xl text-slate-600 mb-3 block" />
          <h3 className="text-lg font-semibold text-slate-200">
            {groups.length === 0 ? 'No groups created yet' : 'No matching groups found'}
          </h3>
          <p className="text-sm text-slate-400 mt-1 mb-6">
            {groups.length === 0
              ? 'Create a group or join one using an invite code.'
              : 'Try a different search keyword.'}
          </p>
          {groups.length === 0 && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="rounded-xl bg-sky-400 hover:bg-sky-300 text-[#07111f] font-semibold text-sm px-5 py-2.5"
            >
              Create First Group
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredGroups.map((group) => (
            <GroupCard
              key={group.groupId}
              group={group}
              isActive={String(group.groupId) === String(selectedGroupId)}
              currentUserId={user?.userId}
              onSelect={(id) => {
                selectGroup(id);
                setFeedback({ type: 'success', message: `Active group switched to "${group.groupName}".` });
              }}
              onOpenDetails={(id) => navigate(`/groups/${id}`)}
              onDelete={handleDeleteGroup}
            />
          ))}
        </div>
      )}

      {/* Create Group Modal */}
      <Modal
        isOpen={createOpen}
        title="Create New Group"
        icon="fa-solid fa-users-rectangle"
        onClose={() => setCreateOpen(false)}
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div>
            <label htmlFor="newGroupName" className="block text-xs font-medium text-slate-300 mb-1.5">
              Group Name
            </label>
            <input
              id="newGroupName"
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="e.g., Goa Roadtrip 2026"
              required
              className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-4 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="newGroupCategory" className="block text-xs font-medium text-slate-300 mb-1.5">
              Category
            </label>
            <select
              id="newGroupCategory"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-4 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
            >
              {GROUP_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="newGroupDesc" className="block text-xs font-medium text-slate-300 mb-1.5">
              Description (Optional)
            </label>
            <input
              id="newGroupDesc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short note about this group"
              className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-4 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
            />
          </div>

          {/* Search & Invite Registered Members */}
          <div>
            <label htmlFor="memberSearchInput" className="block text-xs font-medium text-slate-300 mb-1.5">
              Invite Registered Users (Optional)
            </label>
            <input
              id="memberSearchInput"
              type="text"
              value={userSearchTerm}
              onChange={(e) => handleUserSearch(e.target.value)}
              placeholder="Search by name, User ID, or email..."
              className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-4 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
            />
            {userResults.length > 0 && (
              <div className="mt-2 max-h-36 overflow-y-auto rounded-xl bg-slate-950 border border-white/10 divide-y divide-white/5">
                {userResults.map((u) => (
                  <button
                    key={u.userId}
                    type="button"
                    onClick={() => addRegisteredMember(u)}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-white/5 flex items-center justify-between"
                  >
                    <span>
                      <strong className="text-slate-100">{u.name}</strong>{' '}
                      <span className="text-slate-400">({u.userId})</span>
                    </span>
                    <span className="text-sky-400 font-semibold">+ Add</span>
                  </button>
                ))}
              </div>
            )}

            {addedMembers.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {addedMembers.map((m) => (
                  <span
                    key={m.memberId}
                    className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-sky-400/15 text-sky-300 border border-sky-400/25"
                  >
                    {m.name}
                    <button
                      type="button"
                      onClick={() => removeAddedMember(m.memberId)}
                      className="hover:text-white"
                    >
                      <i className="fa-solid fa-xmark text-[10px]" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <AlertBanner type="error" message={createError} />

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="rounded-xl bg-sky-400 hover:bg-sky-300 disabled:opacity-60 text-[#07111f] font-semibold text-sm px-5 py-2"
            >
              {creating ? 'Creating...' : 'Create Group'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Join Group Modal */}
      <Modal
        isOpen={joinOpen}
        title="Join Group with Code"
        icon="fa-solid fa-link"
        onClose={() => setJoinOpen(false)}
      >
        <form onSubmit={handleJoinSubmit} className="space-y-4">
          <div>
            <label htmlFor="joinGroupCode" className="block text-xs font-medium text-slate-300 mb-1.5">
              6-Character Invite Code
            </label>
            <input
              id="joinGroupCode"
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="e.g., GOA202"
              maxLength={12}
              required
              className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-4 py-3 text-center text-lg font-mono tracking-widest uppercase text-sky-400 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <AlertBanner type="error" message={joinError} />

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setJoinOpen(false)}
              className="rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={joining}
              className="rounded-xl bg-sky-400 hover:bg-sky-300 disabled:opacity-60 text-[#07111f] font-semibold text-sm px-5 py-2"
            >
              {joining ? 'Joining...' : 'Join Group'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
