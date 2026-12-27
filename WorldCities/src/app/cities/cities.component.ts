import { Component, OnInit, ViewChild } from '@angular/core';
// HttpParams takes key-value pairs and efficiently converts them 
// into the correctly formatted and encoded URL query parameters.
//import { HttpClient, HttpParams } from '@angular/common/http';
//import { environment} from '/../../environments/environment';
import {City} from './city';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { CityService } from './city.service';
import  {AuthService} from '../auth/auth.service';
//import { ApiResult } from '../base.service';

@Component({
  selector: 'app-cities',
  templateUrl: './cities.component.html',
  styleUrl: './cities.component.scss'
})

export class CitiesComponent implements OnInit {
  
  public displayedColumns: string[] = ["id", "name", "lat", "lon", "countryName"];

  public cities: MatTableDataSource<City> = new MatTableDataSource<City>([]);

  defaultPageIndex: number = 0;

  defaultPageSize: number = 10;

  public defaultSortColumn: string = "id";

  public defaultSortOrder: "asc" | "desc" = "asc";

  defaultFilterColumn: string = "name";

  filterQuery?:string;

  // Finds the running instance of the HTML MatPaginator element and binds it to paginator class property
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  @ViewChild(MatSort) sort!: MatSort;

  constructor (private cityService: CityService, public authService: AuthService)
  {

  }

  filterTextChanged: Subject<string> = new Subject<string>();

  ngOnInit() {

    this.loadData();

  }

  // Debounce filter text changes
  onFilterTextChanged(filterText: string) {
    // This checks if we have already "subscribed" to this stream of text to prevent creating 
    // a new subscription everytime a user types.
    if (this.filterTextChanged.observers.length === 0) {
      //.pipe() is like an assembly line with workers at each station perfoming an action to the data
      this.filterTextChanged.pipe(debounceTime(1000), // Station 1: The Gatekeeper (Holds back the flood of keystrokes)
      distinctUntilChanged()) // Station 2: The Quality Inspector (Blocks duplicate values)
      .subscribe(query => {
        this.loadData(query);
      });
    }
    this.filterTextChanged.next(filterText);
  }

  loadData(query?: string) {
    
    // Manually create the initial PageEvent to load the first page data.
    var pageEvent = new PageEvent();

    pageEvent.pageIndex = this.defaultPageIndex;

    pageEvent.pageSize = this.defaultPageSize;

    this.filterQuery = query;

    // Calls the main data loading function, passing it the necessary starting parameters so that it loads the first page data
    this.getData(pageEvent);
    
  }


  getData(event: PageEvent) {

    let sortColumn = (this.sort) ? this.sort.active : this.defaultSortColumn;

    let sortOrder = (this.sort) ? this.sort.direction : this.defaultSortOrder;

    let filterColumn = (this.filterQuery) ? this.defaultFilterColumn : null;

    let filterQuery = (this.filterQuery) ? this.filterQuery: null;

    this.cityService.getData(
      event.pageIndex,
      event.pageSize,
      sortColumn,
      sortOrder,
      filterColumn,
      filterQuery
    ).subscribe({
      next: result => {
      this.paginator.length = result.totalCount;
      this.paginator.pageIndex = result.pageIndex;
      this.paginator.pageSize = result.pageSize;
      this.cities = new MatTableDataSource<City>(result.data)},
      error: error => console.error(error)
    })
    /*
    //Old code before CityService added to make it more DRY
    let url = "api/cities";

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
    //parmas in shorthand property object -> params: params
    this.http.get<any>(url, {params}).subscribe(result => {

      this.paginator.length = result.totalCount;

      this.paginator.pageIndex = result.pageIndex;

      this.paginator.pageSize = result.pageSize;

      this.cities.data = result.data;

    }, error => console.error(error));
    */
  }

}