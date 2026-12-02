import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export abstract class BaseService<T> {

  constructor(protected http: HttpClient) { }

  //Abstract methods
  abstract getData(
    pageIndex: number,
    pageSize: number,
    sorColumn: string,
    sortOrder: string,
    filterColumn: string | null,
    filterQuery: string | null
  ): Observable<ApiResult<T>>;
  
  abstract get(id: number): Observable<T>;
  abstract put(item: T): Observable<T>;
  abstract post(item: T): Observable<T>;

  //Protected method
  protected getUrl(url:string): string {

    return url;
    
  }
}

export interface ApiResult<T> {
  data: T[];
  pageIndex: number,
  pageSize: number,
  totalCount: number,
  totalPages: number;
  sortColumn: string;
  sortOrder: string,
  filterColumn: string,
  filterQuery: string
}
