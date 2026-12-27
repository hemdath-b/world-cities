import { Component, OnInit } from '@angular/core';
//import { HttpClient, HttpParams } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { FormGroup, FormBuilder, Validators, AbstractControl, AsyncValidatorFn } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';
import { Country } from './country';
import { CountryService } from './country.service';
import { BaseFormComponent } from '../base-form.component';
import { AuthService } from '../auth/auth.service';


@Component({
  selector: 'app-country-edit',
  templateUrl: './country-edit.component.html',
  styleUrl: './country-edit.component.scss'
})

export class CountryEditComponent extends BaseFormComponent implements OnInit {

  /* 
  //We remove this code because we implemented a BaseFormComponent superclass that will contain getErrors() 
    getErrors(
      // AbstractControl is a base class to FormGroup, FormControl and FormArray
      control: AbstractControl, displayName: string): string[] 
      {
        let errors: string[] = [];
        Object.keys(control.errors || {}).forEach((key) => {
          switch(key) {
            case 'required':
              errors.push(`${displayName} is required`);
              break;
            case 'pattern':
              errors.push(`${displayName} contains invalied characters`);
              break;
            case 'isDupeField':
              errors.push(`${displayName} already exists. Please choose another`);
              break;
            default:
              errors.push(`${displayName} is invalid!`);   
          }
        })
          return errors;
      }
  */

  // The form model
  //form!: FormGroup;

  // Activity log for debugging purposes
  activityLog?: string = "";

  // The view title
  title?: string;

  // The country object to edit or create
  country?: Country;

  // The country object id, as fetched from the active route:
  // It's NULL when we're adding a new country,
  // and not NULL when we're editing an existing one

  id?: number;

  // The countries array for the select 
  countries?: Country[];

  private destroySubject = new Subject();

  constructor(
    private fb: FormBuilder, private activatedRoute: ActivatedRoute,
    private router: Router,
    private countryService: CountryService,
    public authService: AuthService) {

    super();

  }

  ngOnInit() {
    this.form = this.fb.group({
      name: ['', { validators: [Validators.required], asyncValidators: [this.isDupeField("name")] }],
      iso2: ['', { validators: [Validators.required, Validators.pattern(/^[a-zA-Z]{2}$/)], asyncValidators: [this.isDupeField("iso2")] }],
      iso3: ['', { validators: [Validators.required, Validators.pattern(/^[a-zA-Z]{3}$/)], asyncValidators: [this.isDupeField("iso3")] }]
    });

    // React to form changes
    this.form.valueChanges.pipe(takeUntil(this.destroySubject)).subscribe(() => {
      if (!this.form.dirty) {
        this.log("Form was loaded with initial values");
      }
      else {
        this.log("Form values were updated by user");
      }
    });

    //React to form.name control changes
    this.form.get("name")!.valueChanges.pipe(takeUntil(this.destroySubject)).subscribe(() => {
      // form.dirty returns a boolean depending wether the user
      // changed an input value in the form
      if (!this.form.dirty) {
        this.log("Name was uploaded with initial values");
      } else {
        this.log("Name was updated by user");
      }
    });

    this.loadData();
  }

  log(str: string) {

    this.activityLog += "[" + new Date().toLocaleString() + "] " + str + "<br/>";

  }

  ngOnDestroy() {
    // Emit a value wit the takeUntil notifier
    this.destroySubject.next(true);

    // Complete the subject
    this.destroySubject.complete();
  }

  loadData() {
    {

      // Retrieve this ID from the 'id' parameter
      var idParam = this.activatedRoute.snapshot.paramMap.get('id');
      this.id = idParam ? +idParam : 0;

      if (this.id) {
        // EDIT MODE

        this.countryService.get(this.id).subscribe({
          next: (result) => {
            this.country = result;
            this.title = "Edit - " + this.country.name;
            //takes the country information from the backend and applies them in the form in the respective fields
            this.form.patchValue(this.country);

          },
          error: (error) => {
            console.error(error);
          }
        })
      }
      else {

        this.title = "Create a new Country";

      }
    }
  }

  onSubmit() {

    let country = (this.country) ? this.country : <Country>{};

    if (country) {

      country.name = this.form.controls['name'].value;
      country.iso2 = this.form.controls['iso2'].value;
      country.iso3 = this.form.controls['iso3'].value;

      if (this.id) {
        //EDIT MODE

        let url = "api/Countries/" + country.id;

        this.countryService.put(country).subscribe({
          next: (result) => {

            console.log("Country " + country!.id + " has been successfully updated");
            // Go back to the countries view
            this.router.navigate(['/country-data']);
          },
          error: (error) => {

            console.warn("Failed to update the information", error);

          },
          complete: () => {

            console.log("The update was was completed successfully!");

          }
        })
      }
      else {
        //ADD NEW MODE
        /* Old code before countryService implementation
        let url = 'api/Countries';
        this.http.post<Country>(url, country).subscribe({
        */
        this.countryService.post(country).subscribe({
          next: result => {

            console.log("Country " + result.id + " been successfully created.");
            this.router.navigate(['/country-data']);
          },
          error: error => {

            console.error(error);

          }
        })
      }
    }
  }

  delete() {
    if (this.id) {
      if (confirm("Are you sure you want to delete this country?")) {
        this.countryService.delete(this.id).subscribe({
          next: result => {
            console.log("Country " + this.id + " has been successfully deleted.");
            this.router.navigate(['/country-data']);
          },
          error: error => {
            console.error(error);
          }
        })
      }
    }
  }

  isDupeField(fieldName: string): AsyncValidatorFn {
    return (control: AbstractControl): Observable<{ [key: string]: any } | null> => {
      return this.countryService.isDupeField(
        this.id ?? 0,
        fieldName,
        control.value)
        .pipe(map(result => {
          return (result ? { isDupeField: true } : null);
        }))
    }
  }
  /* Old isDupeField function before countryService implementation
  isDupeField(fieldName: string): AsyncValidatorFn{
    return (control: AbstractControl): Observable<{
      [key: string]: any
    } | null> => {
      const params = new HttpParams() 
      .set("countryId", (this.id) ? this.id.toString() : "0")
      .set("fieldname", fieldName)
      .set("fieldValue", control.value);

      const url = "api/Countries/IsDupeField";
      // Null: We aren't sending a "Body" (JSON object like in isDupeCity()), because all our data is in the params (the URL).
      return this.http.post<boolean>(url, null, {params})
      .pipe(map(result => {
        return result ? {isDupeField: true} : null;
      }), take(1))
    }
  } */
}
