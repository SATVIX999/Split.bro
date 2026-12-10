const TOKEN_KEY = 'token';
const USER_KEY = 'currentUser';
const LEGACY_USER_KEY = 'smartSettleCurrentUser';
const SELECTED_GROUP_KEY = 'selectedGroupId';

export function getAuthToken() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token || typeof token !== 'string') return null;
    const trimmed = token.trim();
    if (!trimmed || trimmed === 'null' || trimmed === 'undefined') {
      return null;
    }
    return trimmed;
  } catch {
    return null;
  }
}

export function getCurrentUser() {
  const token = getAuthToken();
  if (!token) {
    return null;
  }
  try {
    const userStr = localStorage.getItem(USER_KEY) || localStorage.getItem(LEGACY_USER_KEY);
    if (!userStr) return null;
    const user = JSON.parse(userStr);
    if (!user || typeof user !== 'object' || !user.userId) return null;
    return user;
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return Boolean(getAuthToken() && getCurrentUser());
}

export function saveAuthSession(token, user) {
  try {
    if (token && user) {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      localStorage.setItem(LEGACY_USER_KEY, JSON.stringify(user));
    }
  } catch {
    // ignore storage errors
  }
}

export function saveCurrentUser(user) {
  try {
    if (user && typeof user === 'object') {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      localStorage.setItem(LEGACY_USER_KEY, JSON.stringify(user));
    } else {
      clearAuthState();
    }
  } catch {
    // ignore storage errors
  }
}

export function clearAuthState() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(LEGACY_USER_KEY);
    localStorage.removeItem(SELECTED_GROUP_KEY);
    sessionStorage.removeItem('smartSettleExpenseDraft');
    sessionStorage.removeItem('redirectAfterLogin');
  } catch {
    // ignore storage errors
  }
}

export function getSelectedGroupId() {
  try {
    return localStorage.getItem(SELECTED_GROUP_KEY) || '';
  } catch {
    return '';
  }
}

export function setSelectedGroupId(groupId) {
  try {
    if (groupId) {
      localStorage.setItem(SELECTED_GROUP_KEY, String(groupId));
    } else {
      localStorage.removeItem(SELECTED_GROUP_KEY);
    }
  } catch {
    // ignore storage errors
  }
}
