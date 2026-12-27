import { Component, OnInit, ViewChild } from '@angular/core';
//import { HttpClient, HttpParams } from '@angular/common/http';
import { Country } from './country';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator, PageEvent} from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { CountryService } from './country.service';
import { AuthService } from '../auth/auth.service';


@Component({
  selector: 'app-countries',
  templateUrl: './countries.component.html',
  styleUrl: './countries.component.scss'
})

export class CountriesComponent implements OnInit {

  public displayedColumns: string[] = ["id", "name", "iso2", "iso3", "totCities"];

  public countries: MatTableDataSource<Country> = new MatTableDataSource<Country>([]);

  defaultPageIndex: number = 0;

  defaultPageSize: number = 10;

  public defaultSortColumn:string = "id";

  public defaultSortOrder: "asc" | "desc" = "asc";

  public defaultFilterColumn: string = "name";

  filterQuery?: string;

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  @ViewChild(MatSort) sort!: MatSort; 


  constructor(private countryService: CountryService, public authService: AuthService) 
  {}
  
  filterTextChanged: Subject<string> = new Subject<string>();

  ngOnInit(): void {

    this.loadData();

  }

  // Debounce filter text changes
  onFilterTextChanged(filterText: string) {
    // This checks if we have already "subscribed" to this stream of text to prevent creating
    // a new subscription everytime a user types
    /*
    Subject keeps an internal list (.observers)i.e Observer<T> [] of every active subscriber currently listening to it. 
    So .observers.length === 0 means "nobody is subscribed to this subject right now
    */
    if (this.filterTextChanged.observers.length===0) {
      this.filterTextChanged.pipe(debounceTime(1000), distinctUntilChanged())
      .subscribe(query => {
        this.loadData(query);
      });
    }
    this.filterTextChanged.next(filterText);
  }

  loadData(query?: string){

    var pageEvent = new PageEvent();

    pageEvent.pageIndex = this.defaultPageIndex;

    pageEvent.pageSize = this.defaultPageSize;

    this.filterQuery = query;

    this.getData(pageEvent);

  }

  getData(event: PageEvent) {

    let sortColumn = (this.sort) ? this.sort.active : this.defaultSortColumn;
    let sortOrder = (this.sort) ? this.sort.direction : this.defaultSortOrder;
    let filterColumn = (this.filterQuery) ? this.defaultFilterColumn : null;
    let filterQuery = (this.filterQuery) ? this.filterQuery : null;

    this.countryService.getData(
      event.pageIndex,
      event.pageSize,
      sortColumn,
      sortOrder,
      filterColumn,
      filterQuery
    ).subscribe({
      next: (result) => {
        this.paginator.length = result.totalCount;
        this.paginator.pageIndex = result.pageIndex;
        this.paginator.pageSize = result.pageSize;
        this.countries = new MatTableDataSource<Country>(result.data)
      },
      error: (error) => {
        console.error(error);
      }
    })

    /*
    //Old code before implementation of CountryService
    let url = "api/countries";

    var params = new HttpParams()
    .set("pageIndex", event.pageIndex.toString())
    .set("pageSize", event.pageSize.toString())
    .set("sortColumn", (this.sort) ? this.sort.active : this.defaultSortColumn)
    .set("sortOrder", (this.sort) ? this.sort.direction : this.defaultSortOrder);


    if (this.filterQuery) {

      params = params
      .set("filterColumn", this.defaultFilterColumn)
      .set("filterQuery", this.filterQuery);

    }


    this.http.get<any>(url, {params}).subscribe(result => {

      this.paginator.length = result.totalCount;

      this.paginator.pageIndex = result.pageIndex;

      this.paginator.pageSize = result.pageSize;

      this.countries.data = result.data;

    }, error => console.error(error));
  
    */
  }
  
}

