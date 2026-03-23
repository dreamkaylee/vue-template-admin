export interface PasswordStrength {
  level: number
  label: string
  color: string
}

export function usePasswordStrength() {
  function getPasswordStrength(pw: string): PasswordStrength {
    let score = 0
    if (pw.length >= 8) score++
    if (pw.length >= 12) score++
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++
    if (/\d/.test(pw)) score++
    if (/[^a-zA-Z0-9]/.test(pw)) score++
    if (score <= 1) return { level: 1, label: '弱', color: 'var(--color-danger)' }
    if (score <= 3) return { level: 2, label: '中', color: 'var(--color-warning)' }
    return { level: 3, label: '强', color: 'var(--color-success)' }
  }

  return { getPasswordStrength }
}
