const REQUIRED_VARS = [
  "MONGO_URI",
  "ACCESS_TOKEN_SECRET",
  "JWT_REFRESH_SECRET",
];

const PLACEHOLDER_VALUES = [
  "your_super_secret_access_key_change_in_production",
  "refresh_token_secret",
  "changeme",
  "change_me",
  "secret",
];

export const validateEnv = () => {
  const missing = REQUIRED_VARS.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
  }

  const warnings = [];

  for (const key of ["ACCESS_TOKEN_SECRET", "JWT_REFRESH_SECRET"]) {
    const value = String(process.env[key] || "");

    if (value.length < 32) {
      warnings.push(`${key} should be at least 32 characters long`);
    }

    const lowered = value.toLowerCase();
    if (PLACEHOLDER_VALUES.some((placeholder) => lowered.includes(placeholder))) {
      warnings.push(`${key} looks like a placeholder and should be replaced`);
    }
  }

  if (process.env.ACCESS_TOKEN_SECRET === process.env.JWT_REFRESH_SECRET) {
    warnings.push(
      "ACCESS_TOKEN_SECRET and JWT_REFRESH_SECRET should be different values"
    );
  }

  warnings.forEach((warning) => console.warn(`[security] ${warning}`));

  return { warnings };
};
