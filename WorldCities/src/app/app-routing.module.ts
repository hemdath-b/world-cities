import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { CitiesComponent } from './cities/cities.component';
import { CountriesComponent } from './countries/countries.component';
import { CityEditComponent } from './cities/city-edit.component';
import { CountryEditComponent } from './countries/country-edit.component';



//Setting the navigation route here:
const routes: Routes = [
  {path: "", component: HomeComponent},
  {path: "city-data", component: CitiesComponent},
  {path: "country-data", component: CountriesComponent},
/*
/city/10 - id.value=10  Purpose=Edit (api/Cities/10)  Pre-filled via patchValue  
/city - id.value=null  Purpose=Create Empty/Default values
*/
  {path: "city/:id", component: CityEditComponent},
  {path: "city", component: CityEditComponent},
  {path: "country/:id", component: CountryEditComponent},
  {path: "country", component: CountryEditComponent},
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
