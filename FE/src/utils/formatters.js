export function formatINR(amount) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatShortDate(dateValue) {
  if (!dateValue) return 'Recent';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getMemberId(member) {
  if (!member) return '';
  if (typeof member === 'object') {
    return member.type === 'guest'
      ? member.memberId
      : member.userId || member.memberId || '';
  }
  return String(member);
}

export function getMemberName(member) {
  if (!member) return 'Member';
  if (typeof member === 'object') {
    return member.name || member.userId || member.memberId || 'Member';
  }
  return String(member);
}

export function isGuestMember(member) {
  return Boolean(member && typeof member === 'object' && member.type === 'guest');
}

export function getCategoryIconClass(category) {
  switch (String(category || '').toLowerCase()) {
    case 'food':
      return 'fa-solid fa-utensils';
    case 'transport':
      return 'fa-solid fa-car';
    case 'hotel':
      return 'fa-solid fa-hotel';
    case 'shopping':
      return 'fa-solid fa-bag-shopping';
    case 'activities':
      return 'fa-solid fa-ticket';
    case 'trip':
      return 'fa-solid fa-plane-departure';
    case 'home':
      return 'fa-solid fa-house';
    case 'couple':
      return 'fa-solid fa-heart';
    case 'project':
      return 'fa-solid fa-briefcase';
    default:
      return 'fa-solid fa-receipt';
  }
}
