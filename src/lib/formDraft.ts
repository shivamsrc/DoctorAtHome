// Prescription / invoice form ka draft browser mein save rehta hai,
// taaki back, refresh ya galti se band hone par bhara hua data na hate.
const PREFIX = "dah-draft:";

export const loadDraft = <T,>(key: string, fallback: T): T => {
  try {
    const saved = localStorage.getItem(PREFIX + key);
    return saved ? { ...fallback, ...JSON.parse(saved) } : fallback;
  } catch {
    return fallback;
  }
};

export const saveDraft = (key: string, form: unknown) => {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(form));
  } catch {
    // storage band ho to form normal tarike se chalta rahega
  }
};

export const clearDraft = (key: string) => {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // kuch nahi karna
  }
};

// Logout par patient ka data browser se hata do
export const clearAllDrafts = () => {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    // kuch nahi karna
  }
};