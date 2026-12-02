import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from "@angular/router";
import { AuthService } from "../auth/auth.service";
import { Subject, takeUntil } from "rxjs";

@Component({
  selector: 'app-nav-menu',
  templateUrl: './nav-menu.component.html',
  styleUrl: './nav-menu.component.scss'
})
export class NavMenuComponent implements OnInit, OnDestroy {

  private destroyObject = new Subject();
  isLoggedIn: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router) {
      this.authService.authStatus.pipe(takeUntil(this.destroyObject)).subscribe(result => {
        this.isLoggedIn = result;
      })
   }

  onLogout():void {
    this.authService.logout();
    this.router.navigate(["/"]);
   }

  ngOnInit(): void {
    this.isLoggedIn = this.authService.isAuthenticated();
  }

  ngOnDestroy(): void {
    this.destroyObject.next(true);
    this.destroyObject.complete();
  }
  

}
