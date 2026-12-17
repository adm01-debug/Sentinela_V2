// String manipulation utilities

/**
 * Capitalize first letter
 */
export function capitalize(str): string {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Capitalize each word
 */
export function capitalizeWords(str): string {
  return str.split(" ").map(capitalize).join(" ");
}

/**
 * Truncate string with ellipsis
 */
export function truncate(str: string, length: number, suffix = "..."): string {
  if (!str || str.length <= length) return str;
  return str.slice(0, length - suffix.length) + suffix;
}

/**
 * Slugify a string
 */
export function slugify(str): string {
  const normalized = String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return (
    normalized
      .split(/[^a-z0-9]+/)
      .filter(Boolean)
      .join("-") || "n-a"
  );
}

/**
 * Get initials from name
 */
export function getInitials(name: string, maxLength = 2): string {
  return name
    .split(" ")
    .map((word) => word[0])
    .filter(Boolean)
    .slice(0, maxLength)
    .join("")
    .toUpperCase();
}

/**
 * Mask sensitive data
 */
export function maskString(str: string, visibleStart = 4, visibleEnd = 4, maskChar = "*"): string {
  if (str.length <= visibleStart + visibleEnd) return str;
  const start = str.slice(0, visibleStart);
  const end = str.slice(-visibleEnd);
  const masked = maskChar.repeat(str.length - visibleStart - visibleEnd);
  return start + masked + end;
}

/**
 * Primeiras letras do nome (maximo 2), para avatar.
 */
export function initials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Plural simples: sem plural informado, adiciona "s".
 */
export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : plural || singular + 's';
}

/**
 * E-mail mascarado para exibicao: "j***@dominio.com".
 */
export function maskEmail(email: string): string {
  const [user, domain] = email.split('@');
  return user[0] + '***@' + domain;
}
