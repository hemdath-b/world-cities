import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { distinctUntilChanged, Observable, Subject, tap, map } from "rxjs";
import { LoginRequest } from "./login-request";
import { LoginResult } from "./login-result";
import { RegisterRequest } from './register-request';
import { RegisterResult } from './register-result';
import { JwtPayload } from './jwt-payload';

@Injectable({
  providedIn: 'root'
})

//Auth service for handling authentication-related operations such as login, token management, and checking authentication status.
export class AuthService {

  private static readonly ROLE_CLAIM = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

  private tokenKey: string = "token";

  private _authStatus = new Subject<boolean>();
  //public, read-only Observable<boolean> that broadcasts real-time login/logout state changes to any component ensuring the UI updates automatically without page refreshes.
  // subject being asObservable locks it to observable only hiding mutable methods like .next, complete
  public authStatus = this._authStatus.asObservable();

  // Built on top of authStatus and $ signifies the variable is an observable and not a plain string
  readonly username$ = this.authStatus.pipe(map(isLoggedIn => (isLoggedIn ? this.getUsername() ?? 'Guest' : 'Guest')), distinctUntilChanged());


  constructor(
    protected http: HttpClient
  ) { }

  isAuthenticated(): boolean {
    return this.getToken() !== null;
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  init(): void {
    if (this.isAuthenticated()) {
      this.setAuthStatus(true);
    }
  }

  register(item: RegisterRequest): Observable<RegisterResult> {
    let url = "api/Account/Register";
    return this.http.post<RegisterResult>(url, item);
  }

  login(item: LoginRequest): Observable<LoginResult> {
    let url = "api/Account/Login";
    return this.http.post<LoginResult>(url, item).pipe(tap(loginResult => {
      if (loginResult.success && loginResult.token) {
        localStorage.setItem(this.tokenKey, loginResult.token);
        this.setAuthStatus(true);
      }
    }));
  }

  //Retrieving the role from the JWT token stored in localStorage. It decodes the token, extracts the payload, and returns the user's role if present.
  /*
  getRoles(): string[] {
    const token = this.getToken();
    if (!token) {
      return [];
    }

    try {
      const payload = token.split('.')[1];
      if (!payload) {
        return [];
      }
      const padded = payload
        .replace(/-/g, '+')
        .replace(/_/g, '/')
        .padEnd(payload.length + ((4 - (payload.length % 4)) % 4), '=');
      const payloadObject = JSON.parse(atob(padded));
      const rawRole = payloadObject[AuthService.ROLE_CLAIM] ?? payloadObject.role;
      const id = payloadObject.username ?? payloadObject.id;

      if (Array.isArray(rawRole)) {
        return rawRole.map(r => String(r).toLowerCase());
      }
      if (typeof rawRole === 'string' && rawRole.length > 0) {
        return [rawRole.toLowerCase()];
      }
      return [];
    }
    catch {
      return [];
    }
  }
  */

  decodeToken(): JwtPayload | null {
    const token = this.getToken();
    if (!token) {
      return null;
    }
    try {
      const payload = token.split('.')[1];
      if (!payload) {
        return null;
      }
      const padded = payload
        .replace(/-/g, '+')
        .replace(/_/g, '/')
        .padEnd(payload.length + ((4 - (payload.length % 4)) % 4), '=');
      const payloadObject = JSON.parse(atob(padded));
      return payloadObject as JwtPayload;
    }
    catch {
      return null;
    }
  }

  getRoles(): string[] {
    const payload = this.decodeToken();
    if (!payload) {
      return [];
    }
    const rawRole = payload[AuthService.ROLE_CLAIM] ?? payload.role;
    if (Array.isArray(rawRole)) {
      return rawRole.map(r => String(r).toLowerCase());
    }
    if (typeof rawRole === 'string' && rawRole.length > 0) {
      return [rawRole.toLowerCase()];
    }
    return [];
  }

  hasRole(role: string): boolean {
    return this.getRoles().includes(role.toLowerCase());
  }

  isAdmin(): boolean {
    return this.hasRole("administrator");
  }

  getUsername(): string | null {
    const payload = this.decodeToken();
    if (!payload) {
      return null;
    }
    if (typeof payload['username'] === 'string') {
      return payload['username'];
    }
    if (typeof payload.email === 'string') {
      return payload.email;
    }
    return null;
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    this.setAuthStatus(false);
  }

  // setAuthStatus is like the talk button in a group chat. It lets everyone know if you're logged in or out, so the app can update the UI accordingly.
  // _authStatus is the PA system that sends out the message, and authStatus is the public channel that components can subscribe to for updates.
  // navigation components can listen to authStatus to show or hide login/logout buttons based on the user's authentication state, ensuring a seamless user experience without needing to refresh the page.
  private setAuthStatus(isAuthenticated: boolean): void {
    this._authStatus.next(isAuthenticated);
  }
}