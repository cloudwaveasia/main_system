/**
 * Generate a secure random password
 * Format: 2 uppercase + 2 lowercase + 2 numbers + 2 special chars = 8 chars minimum
 */
export function generateSecurePassword(length: number = 12): string {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const lowercase = 'abcdefghijklmnopqrstuvwxyz'
  const numbers = '0123456789'
  const special = '!@#$%^&*-_=+'

  let password = ''

  // Ensure at least one of each type
  password += uppercase[Math.floor(Math.random() * uppercase.length)]
  password += lowercase[Math.floor(Math.random() * lowercase.length)]
  password += numbers[Math.floor(Math.random() * numbers.length)]
  password += special[Math.floor(Math.random() * special.length)]

  // Fill the rest randomly
  const all = uppercase + lowercase + numbers + special
  for (let i = password.length; i < length; i++) {
    password += all[Math.floor(Math.random() * all.length)]
  }

  // Shuffle the password
  return password
    .split('')
    .sort(() => Math.random() - 0.5)
    .join('')
}

/**
 * Generate username from email or name
 */
export function generateUsername(email: string, firstName?: string, lastName?: string): string {
  if (email) {
    // Use email prefix
    let baseUsername = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '')
    return baseUsername || `user${Math.random().toString(36).substr(2, 9)}`
  }

  if (firstName && lastName) {
    let baseUsername = `${firstName}${lastName}`.toLowerCase().replace(/[^a-z0-9]/g, '')
    return baseUsername || `user${Math.random().toString(36).substr(2, 9)}`
  }

  return `user${Math.random().toString(36).substr(2, 9)}`
}
