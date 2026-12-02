import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { Observable, Subject, tap } from "rxjs";
import { LoginRequest } from "./login-request";
import { LoginResult } from "./login-result";
import { RegisterRequest } from './register-request';
import { RegisterResult } from './register-result';

@Injectable({
  providedIn: 'root'
})

//Auth service for handling authentication-related operations such as login, token management, and checking authentication status.
export class AuthService {

  private tokenKey: string = "token";

  private _authStatus = new Subject<boolean>();
  //public, read-only Observable<boolean> that broadcasts real-time login/logout state changes to any component ensuring the UI updates automatically without page refreshes.
  public authStatus = this._authStatus.asObservable();

  constructor(
    protected http: HttpClient
  ) { }

  isAuthenticated(): boolean {
    return this.getToken() !== null;
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  init():void {
    if (this.isAuthenticated()) {
      this.setAuthStatus(true);
    }
  }

  register(item: RegisterRequest): Observable<RegisterResult> {
    let url = "api/Account/Register";
    return this.http.post<RegisterResult>(url, item).pipe(tap(registerResult => {
      if (registerResult.success) {
        
      }
    }));
  }

  login(item: LoginRequest):Observable<LoginResult> {
    let url = "api/Account/Login";
    return this.http.post<LoginResult>(url, item).pipe(tap(loginResult => {
      if (loginResult.success && loginResult.token) {
        localStorage.setItem(this.tokenKey, loginResult.token);
        this.setAuthStatus(true);
      }
    } ));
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