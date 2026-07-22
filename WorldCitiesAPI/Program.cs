using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Builder;
using WorldCitiesAPI.Data;
using WorldCitiesAPI.Data.Models;
using OfficeOpenXml;
using System.Linq;
using Serilog;
using Serilog.Events;
using Serilog.Sinks.MSSqlServer;
using System.ComponentModel.DataAnnotations.Schema;
using System.Data.Common;


var builder = WebApplication.CreateBuilder(args);

// Adding SeriLog support for logging into Azure db
builder.Host.UseSerilog((ctx, lc) => lc
    .ReadFrom.Configuration(ctx.Configuration)
    .WriteTo.MSSqlServer(connectionString: 
            ctx.Configuration.GetConnectionString("LogConnection"),
        restrictedToMinimumLevel: LogEventLevel.Information,
        sinkOptions: new MSSqlServerSinkOptions
        {
            TableName = "LogEvents",
            AutoCreateSqlTable = true
        }
        )
.WriteTo.Console()
);

// Using static class ExcelPackage (e.g., in ExcelPackage.License.SetNonCommercialPersonal(...)) to set the license context here
ExcelPackage.License.SetNonCommercialPersonal("hemdathb");

// Add the Controllers service to the DI container
builder.Services.AddControllers();

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

//Retrieve the connection string from the secret store
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

builder.Services.AddDbContext<ApplicationDbContext>(options => options.UseSqlServer(connectionString));


//here is the request pipeline (assembly line) everything between builder.Build() to app.Run() with specific stations(middleware/endpoints)to handle the requests

var app = builder.Build();

app.UseHttpsRedirection(); //anything with "use" is considereed the middlware that runs and inspects the action

app.UseSerilogRequestLogging();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapControllers();

app.Run();
