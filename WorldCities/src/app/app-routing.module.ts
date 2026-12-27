import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { CitiesComponent } from './cities/cities.component';
import { CountriesComponent } from './countries/countries.component';
import { CityEditComponent } from './cities/city-edit.component';
import { CountryEditComponent } from './countries/country-edit.component';
import { LoginComponent } from './auth/login.component';
import {RegisterComponent} from './auth/register.component';
import { AuthGuard } from './auth/auth.guard';


//Setting the navigation route here:
const routes: Routes = [
  {path: "", component: HomeComponent},
  {path: "city-data", component: CitiesComponent},
  {path: "country-data", component: CountriesComponent},
  {path: "login", component: LoginComponent},
  {path: "register", component: RegisterComponent},
/*
/city/10 - id.value=10  Purpose=Edit (api/Cities/10)  Pre-filled via patchValue  
/city - id.value=null  Purpose=Create Empty/Default values
*/
  {path: "city/:id", component: CityEditComponent, canActivate: [AuthGuard]},
  {path: "city", component: CityEditComponent, canActivate: [AuthGuard]},
  {path: "country/:id", component: CountryEditComponent, canActivate: [AuthGuard]},
  {path: "country", component: CountryEditComponent, canActivate: [AuthGuard]},
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})

export class AppRoutingModule {}
