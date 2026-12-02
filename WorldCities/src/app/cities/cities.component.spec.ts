// Making imports already used in AppModule and CitiesComponent classes as neeed for TestBed
// to reproduce suitable @NgModules

import { ComponentFixture,TestBed } from "@angular/core/testing";
import { BrowserAnimationsModule, NoopAnimationsModule } from '@angular/platform-browser/animations';
import { AngularMaterialModule } from "../angular-material.module";
import { AppComponent } from "../app.component";
import { of } from "rxjs";
import { CitiesComponent } from "./cities.component";
import { CityService } from './city.service';
import { City } from "./city";
import { ApiResult } from '../base.service';
import { RouterTestingModule } from "@angular/router/testing";


describe('CitiesComponent', () => {
    let component: CitiesComponent;
    let fixture: ComponentFixture<CitiesComponent>;

    beforeEach(async() => {
        // Declare & initialize required providers
        // Create a mock cityService with a mock 'getData' method
        let cityService = jasmine.createSpyObj<CityService>('CityService', ['getData']);

        // Configure the 'getData' spy method
        cityService.getData.and.returnValue(
            // return an Observable with some test data
            of<ApiResult<City>>(<ApiResult<City>> {
                data: [
                    <City>{
                        name: 'TestCity1',
                        id: 1, lat: 1, lon: 1, countryId: 1, countryName: 'TestCountry1'
                    },
                    <City> {
                        name: 'TestCity2',
                        id: 2, lat: 1, lon: 1, countryId: 1, countryName: 'TestCountry1'
                    },
                    <City>{
                         name: 'TestCity3',
                         id: 3, lat: 1, lon: 1, countryId: 1, countryName: 'TestCountry1'
                    }
                ],
                totalCount: 3,
                pageIndex: 0,
                pageSize: 10
            }
        ));

        await TestBed.configureTestingModule({
            declarations: [CitiesComponent],
            imports: [
                BrowserAnimationsModule,
                AngularMaterialModule,
                RouterTestingModule
            ],
            providers: [{
                // Reference required providers 
                provide: CityService,
                useValue: cityService
                
        }]})
        .compileComponents();
    });

    beforeEach(() => {
        /*
            The fixture (an instance of ComponentFixture<CitiesComponent>) is the wrapper around both the component and its rendered HTML (DOM). 
           It acts as the bridge between your test code and the Angular testing environment
        */
        fixture = TestBed.createComponent(CitiesComponent);
        component = fixture.componentInstance;

        //TODO: configure fixture/component/children/etc
        component.paginator = jasmine.createSpyObj('MatPaginator', ['length', 'pageIndex', 'pageSize']);

        fixture.detectChanges();
    });

    it('it should create cities component', () => {
        expect(component).toBeTruthy();
    });

    //TODO: implement some other tests
    it('should display a "Cities data" sub title', () => {
        let title = fixture.nativeElement.querySelector('h2');
        expect(title.textContent).toEqual('City Data:');
    });

    it('it should display a list of one or more cities in a table', () => {
        let table = fixture.nativeElement.querySelector('table[mat-table]');
        expect(table).toBeTruthy();

        let tablerows = table.querySelectorAll('tr[mat-row]');
        expect(tablerows.length).toBeGreaterThan(0);
    });
});