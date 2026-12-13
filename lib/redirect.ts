// Only same-origin relative paths are accepted, which prevents open redirects through the ?next= parameter.
export function safeNextPath(value: string | null | undefined, fallback = '/events'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return fallback;
  }
  return value;
}
