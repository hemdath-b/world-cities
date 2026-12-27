import { Component } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { FormGroup, FormControl, Validators, AsyncValidatorFn, ValidatorFn, AbstractControl } from "@angular/forms";
import { BaseFormComponent } from "../base-form.component";
import { RegisterRequest } from "./register-request";
import { RegisterResult } from "./register-result";
import { MatSnackBar } from "@angular/material/snack-bar";
import { AuthService } from "./auth.service";

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent extends BaseFormComponent {

  registerResult?: RegisterResult;

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router, private snackBar: MatSnackBar, private authService: AuthService) {
   
    super();

  }

  ngOnInit(): void {
    this.form = new FormGroup({
      email: new FormControl("", [Validators.required, Validators.email]),
      username: new FormControl("", [Validators.required]),
      password: new FormControl("", [Validators.required, Validators.pattern(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)]),
      confirmPassword: new FormControl("", [Validators.required])
    },
      // Validate password confirmation at the form level because it compares two controls: password and confirm password
      { validators: this.isPasswordMismatch() }
    );
  }

  isPasswordMismatch(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      // Use "control.get(...)"" instead of "this.form" because "this.form" isn't assigned yet when "new FormGroup(...)" runs initial validation.
      const password = control.get('password')?.value;
      const confirmPassword = control.get('confirmPassword')?.value;
      return password !== confirmPassword ? { passwordMismatch: true } : null;
    }
  }

  onSubmit(): void {
    this.registerResult = undefined; // Reset the registerResult before making a new request

    if (this.form?.valid) {
      const registerRequest = <RegisterRequest>{};
      registerRequest.email = this.form.controls['email'].value;
      registerRequest.username = this.form.controls['username'].value;
      registerRequest.password = this.form.controls['password'].value;
      registerRequest.confirmPassword = this.form.controls['confirmPassword'].value;
      
      this.authService.register(registerRequest).subscribe({
        next: () => {
          this.snackBar.open(
            "Registration successful",
            "OK",
            { duration: 5000, horizontalPosition: "center", verticalPosition: "bottom" });
            this.router.navigate(["/login"]);
        },
        error: (err) => {
          this.registerResult = { success: false, message: "Registration failed: " + err.error.message };
        }
      }
      );
    }

  }

}
