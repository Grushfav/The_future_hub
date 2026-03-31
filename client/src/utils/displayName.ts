/** Friendly name from email local-part, e.g. john.doe@x → "John Doe" */
export function displayNameFromEmail(email: string): string {
  const local = email.split("@")[0]?.trim() || "there";
  const words = local.replace(/[._+-]+/g, " ").trim().split(/\s+/);
  return words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}
