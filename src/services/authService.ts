import { v4 as uuidv4 } from 'uuid';
import Cookies from 'js-cookie';
import { User, UserRole, AuthToken, LoginCredentials, SignupData } from '@/types';
import { getDB, addRecord, getRecordsByIndex, getAllRecords, updateRecord } from '@/lib/database';
import { logAudit } from './auditService';

const TOKEN_COOKIE_NAME = 'hms_auth_token';
const TOKEN_EXPIRY_HOURS = 24;

// Simulated password hash (in production, use bcrypt on backend)
function simpleHash(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(16);
}

// Generate a simulated JWT token
function generateToken(user: User): AuthToken {
  const expiresAt = Date.now() + (TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);
  const payload = {
    userId: user.id,
    role: user.role,
    email: user.email,
    exp: expiresAt,
    iat: Date.now(),
  };
  
  // Simulated JWT (base64 encoded payload)
  // In production, this would be properly signed by the backend
  const token = btoa(JSON.stringify(payload));
  
  return {
    token,
    expiresAt,
    userId: user.id,
    role: user.role,
  };
}

// Parse and validate token
export function parseToken(token: string): AuthToken | null {
  try {
    const payload = JSON.parse(atob(token));
    
    if (payload.exp < Date.now()) {
      return null; // Token expired
    }
    
    return {
      token,
      expiresAt: payload.exp,
      userId: payload.userId,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

// Store auth token in cookie
function setAuthCookie(token: AuthToken): void {
  Cookies.set(TOKEN_COOKIE_NAME, token.token, {
    expires: TOKEN_EXPIRY_HOURS / 24, // days
    secure: window.location.protocol === 'https:',
    sameSite: 'strict',
  });
}

// Get stored auth token
export function getAuthCookie(): AuthToken | null {
  const token = Cookies.get(TOKEN_COOKIE_NAME);
  if (!token) return null;
  return parseToken(token);
}

// Clear auth cookie
export function clearAuthCookie(): void {
  Cookies.remove(TOKEN_COOKIE_NAME);
}

// Login user
export async function login(credentials: LoginCredentials): Promise<{ user: User; token: AuthToken }> {
  const users = await getRecordsByIndex('users', 'by-email', credentials.email);
  
  if (users.length === 0) {
    throw new Error('Invalid email or password');
  }
  
  const user = users[0];
  const passwordHash = simpleHash(credentials.password);
  
  // Check stored password (in localStorage for simulation)
  const storedPasswords = JSON.parse(localStorage.getItem('hms_passwords') || '{}');
  
  if (storedPasswords[user.id] !== passwordHash) {
    throw new Error('Invalid email or password');
  }
  
  if (!user.isActive) {
    throw new Error('Account is deactivated. Please contact administrator.');
  }
  
  const token = generateToken(user);
  setAuthCookie(token);
  
  await logAudit(user.id, 'LOGIN', 'user', user.id, 'User logged in');
  
  return { user, token };
}

// Signup new user
export async function signup(data: SignupData): Promise<{ user: User; token: AuthToken }> {
  // Check if email already exists
  const existingUsers = await getRecordsByIndex('users', 'by-email', data.email);
  
  if (existingUsers.length > 0) {
    throw new Error('Email already registered');
  }
  
  const now = new Date().toISOString();
  const userId = uuidv4();
  
  const newUser: User = {
    id: userId,
    email: data.email,
    firstName: data.firstName,
    lastName: data.lastName,
    role: data.role,
    department: data.department,
    phone: data.phone,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };
  
  // Store user
  await addRecord('users', newUser);
  
  // Store password hash (simulated - in production, handled by backend)
  const passwords = JSON.parse(localStorage.getItem('hms_passwords') || '{}');
  passwords[userId] = simpleHash(data.password);
  localStorage.setItem('hms_passwords', JSON.stringify(passwords));
  
  const token = generateToken(newUser);
  setAuthCookie(token);
  
  await logAudit(userId, 'SIGNUP', 'user', userId, 'New user registered');
  
  return { user: newUser, token };
}

// Logout user
export async function logout(userId?: string): Promise<void> {
  if (userId) {
    await logAudit(userId, 'LOGOUT', 'user', userId, 'User logged out');
  }
  clearAuthCookie();
}

// Get current user from token
export async function getCurrentUser(): Promise<User | null> {
  const token = getAuthCookie();
  if (!token) return null;
  
  const db = await getDB();
  const user = await db.get('users', token.userId);
  
  return user || null;
}

// Validate if user has required role
export function hasRole(userRole: UserRole, requiredRoles: UserRole[]): boolean {
  return requiredRoles.includes(userRole);
}

// Forgot password (simulated)
export async function requestPasswordReset(email: string): Promise<void> {
  const users = await getRecordsByIndex('users', 'by-email', email);
  
  if (users.length === 0) {
    // Don't reveal if email exists for security
    return;
  }
  
  // Generate reset token (simulated)
  const resetToken = uuidv4();
  const resetTokens = JSON.parse(localStorage.getItem('hms_reset_tokens') || '{}');
  resetTokens[resetToken] = {
    userId: users[0].id,
    expiresAt: Date.now() + (60 * 60 * 1000), // 1 hour
  };
  localStorage.setItem('hms_reset_tokens', JSON.stringify(resetTokens));
  
  // In production, would send email with reset link
  console.log('Password reset token generated:', resetToken);
  
  await logAudit(users[0].id, 'PASSWORD_RESET_REQUEST', 'user', users[0].id, 'Password reset requested');
}

// Reset password
export async function resetPassword(token: string, newPassword: string): Promise<void> {
  const resetTokens = JSON.parse(localStorage.getItem('hms_reset_tokens') || '{}');
  const tokenData = resetTokens[token];
  
  if (!tokenData) {
    throw new Error('Invalid or expired reset token');
  }
  
  if (tokenData.expiresAt < Date.now()) {
    delete resetTokens[token];
    localStorage.setItem('hms_reset_tokens', JSON.stringify(resetTokens));
    throw new Error('Reset token has expired');
  }
  
  // Update password
  const passwords = JSON.parse(localStorage.getItem('hms_passwords') || '{}');
  passwords[tokenData.userId] = simpleHash(newPassword);
  localStorage.setItem('hms_passwords', JSON.stringify(passwords));
  
  // Remove used token
  delete resetTokens[token];
  localStorage.setItem('hms_reset_tokens', JSON.stringify(resetTokens));
  
  await logAudit(tokenData.userId, 'PASSWORD_RESET', 'user', tokenData.userId, 'Password reset completed');
}

// Update user profile
export async function updateUserProfile(userId: string, updates: Partial<User>): Promise<User> {
  const db = await getDB();
  const user = await db.get('users', userId);
  
  if (!user) {
    throw new Error('User not found');
  }
  
  const updatedUser: User = {
    ...user,
    ...updates,
    id: user.id, // Prevent ID change
    role: user.role, // Prevent role change via profile update
    updatedAt: new Date().toISOString(),
  };
  
  await updateRecord('users', updatedUser);
  
  await logAudit(userId, 'PROFILE_UPDATE', 'user', userId, 'Profile updated');
  
  return updatedUser;
}

// Get all users (admin only)
export async function getAllUsers(): Promise<User[]> {
  return getAllRecords('users');
}
