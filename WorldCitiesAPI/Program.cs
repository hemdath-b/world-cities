using Microsoft.EntityFrameworkCore;
using WorldCitiesAPI.Data;
using WorldCitiesAPI.Data.Models;
using Microsoft.AspNetCore.Identity;
using OfficeOpenXml;    
using Serilog;
using Serilog.Events;
using Serilog.Sinks.MSSqlServer;
using Scalar.AspNetCore;
using Serilog.Debugging;
using System.Diagnostics;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// Send Serilog internal errors to the debug console
SelfLog.Enable(msg => Debug.WriteLine(msg));
SelfLog.Enable(Console.Error);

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

// Add ASP.NET Core Identity services to the DI container, specifying ApplicationUser as the user entity and IdentityRole as the role entity
builder.Services.AddIdentity<ApplicationUser, IdentityRole>(options =>
{
    options.SignIn.RequireConfirmedAccount = true; // Require confirmed email for sign-in
    options.Password.RequireDigit = true; // Require at least one digit in the password
    options.Password.RequireLowercase = true; // Require at least one lowercase letter in the password
    options.Password.RequireUppercase = true; // Require at least one uppercase letter in the password
    options.Password.RequireNonAlphanumeric = true; // Require at least one non-alphanumeric character in the password
    options.Password.RequiredLength = 8; // Require a minimum password length of 8 characters
    options.User.RequireUniqueEmail = true; // Require unique email addresses for users
})
/* Below links the Identity framework to Entity Framework Core, instructing it to store user profiles, hashed passwords, 
and roles inside your SQL/database tables.
*/
.AddEntityFrameworkStores<ApplicationDbContext>();

// Add the JwtHandler service to the DI container, allowing it to be injected into controllers and other services
builder.Services.AddScoped<JwtHandler>();

// Registers authentication services in DI container and validate the JWT token in the request header for each request to the API
builder.Services.AddAuthentication(opt =>
{
    opt.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    opt.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
}).AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        RequireExpirationTime = true,
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["JWTSettings:Issuer"],
        ValidAudience = builder.Configuration["JWTSettings:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(
        System.Text.Encoding.UTF8.GetBytes(builder.Configuration["JWTSettings:SecretKey"] ?? throw new InvalidOperationException("JWTSettings:SecretKey is not configured.")))
    };
});

//here is the request pipeline (assembly line) everything between builder.Build() to app.Run() with specific stations(middleware/endpoints)to handle the requests

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    // Generates the raw OpenAPI JSON specification endpoint at /openapi/v1.json
    app.MapOpenApi();

    // Renders Scalar UI at /scalar/v1
    app.MapScalarApiReference(options =>
    {
        options.WithTitle("World Cities API").WithTheme(ScalarTheme.Moon);
    });
}
app.UseSerilogRequestLogging();

app.UseHttpsRedirection(); //anything with "use" is considereed the middlware that runs and inspects the action

app.UseAuthentication(); //this middleware will check the request header for a valid JWT token and validate it

app.UseAuthorization(); //this middleware will check if the user has the required permissions to access the requested resource

app.MapControllers();

app.Run();
