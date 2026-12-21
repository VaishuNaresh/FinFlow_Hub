export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,24}$/;
const COMMON_TLD_TYPOS = new Set(["con", "cmo", "ocm", "comm", "bet", "nte", "gmial", "gamil"]);

export const isValidEmail = (email) => {
  if (typeof email !== "string") return false;
  const value = email.trim().toLowerCase();
  if (!value || value.length > 254 || !EMAIL_REGEX.test(value)) return false;
  const tld = value.split(".").pop();
  if (COMMON_TLD_TYPOS.has(tld)) return false;
  return true;
};

export const isValidPhone = (phone) =>
  typeof phone === "string" && /^\+?[0-9]{10,15}$/.test(phone.trim());

export const validatePassword = (password) => {
  if (typeof password !== "string" || password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters long`;
  }

  if (password.length > PASSWORD_MAX_LENGTH) {
    return `Password must be at most ${PASSWORD_MAX_LENGTH} characters long`;
  }

  if (!/[A-Za-z]/.test(password)) {
    return "Password must contain at least one letter";
  }

  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one number";
  }

  return null;
};
