// Matches backend User entity
export interface User {
  id?: number;
  username: string;
  password?: string;
  role: string;
  createdTimestamp?: number;
}

// Auth request/response shapes
export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  role: string; // 'ROLE_USER' | 'ROLE_ADMIN'
}

export interface PasswordChangeRequest {
  oldPassword: string;
  newPassword: string;
}

// Decoded JWT payload shape
export interface JwtPayload {
  sub: string;       // username
  iat: number;
  exp: number;
}
