import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from './auth/auth.service';
import { takeUntil, Subject } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit, OnDestroy {

  userTitle = 'Guest';
  private destroy$ = new Subject<void>();


  constructor(private authService: AuthService) {

    this.authService.username$
      .pipe(takeUntil(this.destroy$))
      .subscribe(username => { this.userTitle = username });
  }

  ngOnInit() {
    // Initialize the authentication service to check if the user is already logged in when the app starts.
    this.authService.init();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

}


