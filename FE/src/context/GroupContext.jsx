import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';
import { getSelectedGroupId, setSelectedGroupId } from '../utils/storage';
import { useAuth } from './AuthContext';

const GroupContext = createContext(null);

export function GroupProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setActiveGroupId] = useState(() => getSelectedGroupId());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectGroup = useCallback((groupId) => {
    const value = groupId ? String(groupId) : '';
    setActiveGroupId(value);
    setSelectedGroupId(value);
  }, []);

  const refreshGroups = useCallback(async () => {
    if (!isAuthenticated) {
      setGroups([]);
      return [];
    }

    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/api/groups');
      const list = Array.isArray(data) ? data : [];
      setGroups(list);

      const savedId = getSelectedGroupId();
      const exists = list.some((g) => String(g.groupId) === String(savedId));
      if (exists) {
        setActiveGroupId(String(savedId));
      } else if (list.length > 0) {
        const firstId = String(list[0].groupId);
        setActiveGroupId(firstId);
        setSelectedGroupId(firstId);
      } else {
        setActiveGroupId('');
        setSelectedGroupId('');
      }
      return list;
    } catch (err) {
      setError(err.message || 'Failed to load groups');
      return [];
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshGroups();
    } else {
      setGroups([]);
      setActiveGroupId('');
      setError('');
    }
  }, [isAuthenticated, refreshGroups]);

  const createGroup = useCallback(
    async (payload) => {
      const { data } = await api.post('/api/groups', payload);
      await refreshGroups();
      if (data?.group?.groupId) {
        selectGroup(data.group.groupId);
      }
      return data.group;
    },
    [refreshGroups, selectGroup]
  );

  const joinGroup = useCallback(
    async (groupCode) => {
      const { data } = await api.post('/api/groups/join', {
        groupCode: groupCode.trim().toUpperCase(),
      });
      await refreshGroups();
      if (data?.group?.groupId) {
        selectGroup(data.group.groupId);
      }
      return data;
    },
    [refreshGroups, selectGroup]
  );

  const deleteGroup = useCallback(
    async (groupId) => {
      await api.delete(`/api/groups/${groupId}`);
      await refreshGroups();
    },
    [refreshGroups]
  );

  const addGuestMember = useCallback(
    async (groupId, name) => {
      const { data } = await api.post(`/api/groups/${groupId}/members/guest`, { name });
      await refreshGroups();
      return data;
    },
    [refreshGroups]
  );

  const selectedGroup =
    groups.find((g) => String(g.groupId) === String(selectedGroupId)) || null;

  return (
    <GroupContext.Provider
      value={{
        groups,
        selectedGroupId,
        selectedGroup,
        loading,
        error,
        selectGroup,
        refreshGroups,
        createGroup,
        joinGroup,
        deleteGroup,
        addGuestMember,
      }}
    >
      {children}
    </GroupContext.Provider>
  );
}

export function useGroups() {
  const ctx = useContext(GroupContext);
  if (!ctx) {
    throw new Error('useGroups must be used inside a GroupProvider');
  }
  return ctx;
}
