import { Component, OnInit } from '@angular/core';
import { AuthService } from './auth/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {

  title = 'WorldCities';


  constructor(private authService: AuthService) {}

  ngOnInit() {
    // Initialize the authentication service to check if the user is already logged in when the app starts.
    this.authService.init();
  }

}


