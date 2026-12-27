// Client-side mirror of the server policy in src/lib/auth.js.
// This is only for instant form feedback — the Better Auth server
// hook re-validates every sign-up/reset/change-password request.
export function getPasswordErrors(password) {
  const errors = [];
  if (!password || password.length < 6) {
    errors.push("at least 6 characters");
  }
  if (!/[A-Z]/.test(password || "")) {
    errors.push("one uppercase letter");
  }
  if (!/[a-z]/.test(password || "")) {
    errors.push("one lowercase letter");
  }
  return errors;
}

export function passwordChecks(password) {
  return [
    { label: "At least 6 characters", ok: (password || "").length >= 6 },
    { label: "One uppercase letter", ok: /[A-Z]/.test(password || "") },
    { label: "One lowercase letter", ok: /[a-z]/.test(password || "") },
  ];
}
