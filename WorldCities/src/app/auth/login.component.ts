import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { FormGroup, FormControl, Validators, AbstractControl, AsyncValidatorFn } from "@angular/forms";
import { BaseFormComponent } from "../base-form.component";
import { AuthService } from "./auth.service";
import { LoginRequest } from "./login-request";
import { LoginResult } from "./login-result";


@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent extends BaseFormComponent implements OnInit {

  title?: string;
  loginResult?: LoginResult;
  returnUrl?:string; 

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private authService: AuthService ) {
    super();
  }

  ngOnInit(): void {
    this.form = new FormGroup( {
      email: new FormControl("", [ Validators.required, Validators.email ]),
      password: new FormControl("", [ Validators.required, Validators.minLength(8) ])
    })
    
    this.returnUrl = this.activatedRoute.snapshot.queryParams['returnUrl'] || "/";
  }

  onSubmit(): void {
    if (this.form?.valid) {
      const loginRequest = <LoginRequest>{};
      loginRequest.email = this.form.controls['email'].value;
      loginRequest.password = this.form.controls['password'].value;

      this.authService.login(loginRequest).subscribe({
        next: (result) => {
          this.loginResult = result;
          if (result.success) {
            this.router.navigateByUrl(this.returnUrl || '/');
          }
        },
        complete: () => {
          console.log("Action completed");
        },
        error: (err) => {
        console.error("Error occurred:", err);
        if (err.status === 401) {
          this.loginResult = {
            success: false,
            message: "Invalid email or password."
          };
        } else {
          this.loginResult = {
            success: false,
            message: "An error occurred during login. Please try again later."
          };
        }
       }
      })
    }
  }

}
