const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const sanitizeValue = (value) => {
  if (Array.isArray(value)) return value.map(sanitizeValue);
  if (isPlainObject(value)) return sanitizeObject(value);
  if (typeof value === "string") return value.trim();
  return value;
};

function sanitizeObject(target) {
  for (const key of Object.keys(target)) {
    if (key.startsWith("$") || key.includes(".")) {
      delete target[key];
      continue;
    }

    const value = target[key];

    if (value && typeof value === "object") {
      target[key] = sanitizeValue(value);
    } else if (typeof value === "string") {
      target[key] = value.trim();
    }
  }

  return target;
}

export const sanitizeInput = (req, res, next) => {
  if (isPlainObject(req.body)) sanitizeObject(req.body);
  if (isPlainObject(req.params)) sanitizeObject(req.params);
  return next();
};

export const verifyTrustedOrigin = (allowedOrigins) => (req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }

  const source = req.headers.origin || req.headers.referer;

  if (!source) {
    return next();
  }

  try {
    const { origin } = new URL(source);
    if (allowedOrigins.includes(origin)) {
      return next();
    }
  } catch {
    // Fall through to rejection below.
  }

  return res
    .status(403)
    .json({ message: "Request origin is not allowed" });
};

export const noStore = (req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.set("Pragma", "no-cache");
  return next();
};
