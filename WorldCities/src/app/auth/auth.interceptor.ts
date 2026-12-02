// The Angular httpinterceptor interface to provide a standardized mechanism to intercept and/or
// transform outgoing HTTP requests and/or incoming HTTP responses. 

import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root'
})

export class AuthInterceptor implements HttpInterceptor {
    constructor(private authService: AuthService, private router: Router) {}

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        // Get the auth token from the AuthService
        const token = this.authService.getToken();

        // if the token is present, clone the request
        // replacing the original headers with the authorization

        if (token) {
            req = req.clone({
                setHeaders: {
                    Authorization: `Bearer ${token}`
                }
            });
        }

        // send the request to the next handler
        return next.handle(req).pipe(
            catchError((error) => {
                // Perform Logout on 401 - Authorization HTTP response errors
                if (error instanceof HttpErrorResponse && error.status === 401) {
                    this.authService.logout();
                    this.router.navigate(['/login']);
                }
                return throwError(() => error);
            })
        )
    }
}