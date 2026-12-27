import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Validators, AbstractControl, AsyncValidatorFn, FormBuilder } from "@angular/forms";
import { City } from './city';
import { Country } from '../countries/country';
import { Observable, Subject } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';
import { BaseFormComponent } from '../base-form.component';
import { CityService } from './city.service';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-city-edit',
  templateUrl: './city-edit.component.html',
  styleUrl: './city-edit.component.scss'
})


export class CityEditComponent extends BaseFormComponent implements OnInit {

  //Activity log for debugging purposes
  activityLog?: string = "";

  // The view title
  title?: string;

  // The form model
  //form!: FormGroup;

  // The city object to edit or create
  city?: City;

  // the city object id, as fetched from the active route
  // it's NULL when we're adding a new city,
  // and not NULL when we're editing an existing one
  id?: number;

  // the countries observable array for the select (using asunc pipe)
  countries?: Observable<Country[]>;

  private destroySubject = new Subject();

  constructor(
    private fb: FormBuilder, private activatedRoute: ActivatedRoute,
    private router: Router,
    private cityService: CityService,
    public authService: AuthService) {

    super();

  }


  ngOnInit() {

    // Add validators as arguments in your form model
    /*
    this.form = new FormGroup({
      name: new FormControl('', Validators.required),
      lat: new FormControl('', Validators.required),
      lon: new FormControl('', Validators.required),
      countryId: new FormControl('', Validators.required)
    }, null, this.isDupeCity());
    */


    this.form = this.fb.group({
      name: ['', { validators: [Validators.required], asyncValidators: [this.isDupeCity()] }],
      lat: ['', { validators: [Validators.required, Validators.pattern(/^[-]?[0-9]+(\.[0-9]{1,4})?$/)] }],
      lon: ['', { validators: [Validators.required, Validators.pattern(/^[-]?[0-9]+(\.[0-9]{1,4})?$/)] }],
      countryId: ['', { validators: [Validators.required] }],
      countryName: ['']
    });

    // Forces Angular to immediately recalculate its status and re-run 
    // all of its assigned validation rules—including the custom async isDupeCity() validator.
    this.form.get('countryId')?.valueChanges.subscribe(() => {
      this.form.get('name')?.updateValueAndValidity();
    })

    // React to form changes
    this.form.valueChanges.pipe(takeUntil(this.destroySubject)).subscribe(() => {
      if (!this.form.dirty) {
        this.log("Form was loaded with initial values");
      } else {
        this.log("Form values were updated by user");
      }
    });

    // React to form.name control changes  
    this.form.get("name")!.valueChanges.pipe(takeUntil(this.destroySubject)).subscribe(() => {
      // form.dirty returns a bolean depending whether the user 
      // changed an input value in the form
      if (!this.form.dirty) {
        this.log("Name was uploaded with inital values");
      } else {
        this.log("Name was updated by user");
      }
    })

    this.loadData();

  };

  ngOnDestroy() {
    // Emit a value with the takeUntil notifier
    this.destroySubject.next(true);

    // Complete the subject
    this.destroySubject.complete();
  }

  log(str: string) {

    this.activityLog += "[" + new Date().toLocaleString() + "] " + str + "<br/>";

  }

  isDupeCity(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<{ [key: string]: any } | null> => {
      /*
      var city = <City>{};
      city.id = (this.id) ? +this.id: 0;
      //city.name = this.form.controls['name'].value;
      city.name = control.value;
      city.lat = +this.form.controls['lat'].value;
      city.lon = +this.form.controls['lon'].value;
      city.countryId = +this.form.controls['countryId'].value;
      */

      var city: City = {
        id: (this.id) ? +this.id : 0,
        name: this.form.controls['name'].value,
        //name: control.value, -> Because the validator is attached to both fields, when you picked Japan, the validator ran for the Country field. It took the value of that field (1) and assigned it to the name property of your city object.
        lat: +this.form.controls['lat'].value,
        lon: +this.form.controls['lon'].value,
        countryId: +this.form.controls['countryId'].value,
        countryName: this.form.controls['countryName'].value
      }

      let url = 'api/Cities/IsDupeCity';

      return this.cityService.isDupeCity(city).pipe(map(result => {
        return result ? { isDupeCity: true } : null;
      }), take(1))
    }
  }

  loadData() {

    // load countries
    this.loadCountries();

    // Retrieve the ID from the 'id' parameter
    var idParam = this.activatedRoute.snapshot.paramMap.get('id');
    // Unary operator (+) will convert value to integer
    this.id = idParam ? +idParam : 0;

    if (this.id) {
      //EDIT MODE
      // Fetch the city from the server

      this.cityService.get(this.id).subscribe({
        next: result => {
          this.city = result,
            this.title = "Edit - " + this.city.name;
          //takes the city information from the backend and applies them in the form in their respective fields
          this.form.patchValue(this.city);
        },
        error: error => {
          console.error(`The retrieval task encountered and error: ${error}`);
        },
        complete: () => {
          console.log("The task has been completed successfully!");
        }
      })


      /* Old code before CityService was implmemented
      const url = 'api/Cities/' + this.id;
      this.http.get<City>(url).subscribe({
      next: (result) => {
        this.city = result;
        this.title = "Edit - " + this.city.name;
      
        //takes the city information from the backend and applies them in the form in their respective fields
        this.form.patchValue(this.city);
      },
      error: (error) => {
        console.log("The retrieval task encountered an error ", error);
      },

      complete: () => {
        console.log("The call task has been completed successfully!");
      }

    })
    */
    } else {

      //ADD NEW MODE
      this.title = "Create a new city";

    }

  }


  loadCountries() {
    //fetch all the countries from the server
    /* Old code before CityService was implemented
    let url = "api/Countries";
    let params = new HttpParams()
    .set("pageIndex", "0")
    .set("pageSize", "9999")
    .set("sortColumn", "name");

    this.http.get<any>(url, { params }).subscribe({
      
      next: (result) => {
        
        this.countries = result.data;

      },

      error: (error) => {
        console.error(error);
      }

    })
    
    // Removed the subscription way to implement the angular async pipe method to let it
    // handle unsubscribing for us so we don't have to manually do it
    this.cityService.getCountries(
      0,
      9999,
      "name",
      "asc",
      null,
      null
    ).subscribe({
      next: result => {
        this.countries = result.data;
      },
      error: (error) => {
        console.error(error);
      }
    })
  */

    this.countries = this.cityService.getCountries(
      0,
      9999,
      "name",
      "asc",
      null,
      null
    ).pipe(map(x => x.data));
  }


  delete() {
    if (this.id) {
      if (confirm("Are you sure you want to delete this city?")) {
        this.cityService.delete(this.id).subscribe({
          next: result => {
            console.log("City " + this.id + " has been successfully deleted.");
            this.router.navigate(['/city-data']);
          },
          error: error => {
            console.error(error);
          }
        })
      }
    }
  }
  
  onSubmit() {
    let city = (this.city) ? this.city : <City>{};
    if (city) {

      city.name = this.form.controls['name'].value;
      city.lat = +this.form.controls['lat'].value;
      city.lon = +this.form.controls['lon'].value;
      city.countryId = +this.form.controls['countryId'].value

      if (this.id) {
        //EDIT MODE


        this.cityService.put(city).subscribe({
          next: (result) => {

            console.log("City " + city!.id + " has been updated succesfully!");

            // Go back the cities view
            this.router.navigate(['/city-data']);

          },
          error: (error) => {

            console.log("Failed to update the information: ", error);

          },
          complete: () => {

            console.log("The update task has been completed successfully!");

          }

        });

      } else {
        //ADD NEW MODE   
        this.cityService.post(city).subscribe({
          next: result => {

            console.log("City " + result.id + " has been successfully created.");
            this.router.navigate(['/city-data']);

          },
          error: error => {

            console.error(error);

          }
        })
      }
    }
  }
}
