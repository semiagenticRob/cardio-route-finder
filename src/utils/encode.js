export function encodeState(state) {
  try {
    return btoa(JSON.stringify(state));
  } catch {
    return null;
  }
}

export function decodeState(hash) {
  try {
    return JSON.parse(atob(hash));
  } catch {
    return null;
  }
}
