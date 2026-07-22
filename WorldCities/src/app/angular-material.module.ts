import { NgModule } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatToolbarModule } from "@angular/material/toolbar";
import { MatTableModule } from "@angular/material/table"; // MatTable module for a material designed-styled HTML table for rows of data
import { MatPaginatorModule } from "@angular/material/paginator";
import { MatSortModule } from "@angular/material/sort";
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelect, MatSelectModule } from "@angular/material/select";

// Creating our own module related to angular modules instead of piling them up inside app.module.ts.
// This module needs to be imported to app.module.ts

@NgModule ({
    //Lists the modules that components and services depend on.
    imports: [
        MatButtonModule,
        MatIconModule,
        MatToolbarModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule
    ], 
    //Other modules import this module, the modules listed will provide their respective features
    exports: [
        MatButtonModule,
        MatIconModule,
        MatToolbarModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule
    ]
})

export class AngularMaterialModule {}