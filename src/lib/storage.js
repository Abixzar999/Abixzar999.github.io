const HISTORY_KEY = 'ketiknusa.history.v1';
const HISTORY_LIMIT = 100;

export function loadHistory() {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveResult(result) {
  try {
    const history = loadHistory();
    history.unshift(result);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, HISTORY_LIMIT)));
    return true;
  } catch {
    return false;
  }
}

export function clearHistory() {
  try {
    window.localStorage.removeItem(HISTORY_KEY);
    return true;
  } catch {
    return false;
  }
}
