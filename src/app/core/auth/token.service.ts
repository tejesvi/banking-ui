import { Injectable } from '@angular/core';
import { JwtPayload } from '../models/user.model';

const TOKEN_KEY = 'banking_jwt';

@Injectable({ providedIn: 'root' })
export class TokenService {

  setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  removeToken(): void {
    localStorage.removeItem(TOKEN_KEY);
  }

  isTokenPresent(): boolean {
    return !!this.getToken();
  }

  /**
   * Decode JWT payload without a library.
   * The backend uses HS256 and embeds only `sub`, `iat`, `exp`.
   */
  decodePayload(): JwtPayload | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      const base64Payload = token.split('.')[1];
      const jsonStr = atob(base64Payload.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(jsonStr) as JwtPayload;
    } catch {
      return null;
    }
  }

  isTokenExpired(): boolean {
    const payload = this.decodePayload();
    if (!payload) return true;
    // exp is in seconds, Date.now() in ms
    return payload.exp * 1000 < Date.now();
  }

  getUsername(): string | null {
    return this.decodePayload()?.sub ?? null;
  }
}
