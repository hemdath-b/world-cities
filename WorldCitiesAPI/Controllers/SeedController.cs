using System.Security;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OfficeOpenXml;
using WorldCitiesAPI.Data;
using WorldCitiesAPI.Data.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Authorization;

namespace WorldCitiesAPI.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize(Roles = "Administrator")]
    public class SeedController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly RoleManager<IdentityRole> _roleManager;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IWebHostEnvironment _env;
        private readonly IConfiguration _configuration;

        public SeedController(ApplicationDbContext context, RoleManager<IdentityRole> roleManager, UserManager<ApplicationUser> userManager, IWebHostEnvironment env, IConfiguration configuration)
        {
            _context = context;
            _roleManager = roleManager;
            _userManager = userManager;
            _env = env;
            _configuration = configuration;
        }

        [HttpGet]
        public async Task<ActionResult> Import()
        {

            // prevents non-development environments from running this method
            if (!_env.IsDevelopment())
                throw new SecurityException("Not allowed");

            // New edempotency check. Only run if the database is empty
            if (await _context.Countries.AnyAsync())
                return new JsonResult(new { message = "Database already contains countries... Seeding skipped!" });
 

            var path = Path.Combine(_env.ContentRootPath, "Data/Source/worldcities.xlsx");

            using var stream = System.IO.File.OpenRead(path);
            using var excelPackage = new ExcelPackage(stream);

            // get the first worksheet
            var worksheet = excelPackage.Workbook.Worksheets[0];

            // define how many rows we want to process
            //var nEndRow = worksheet.Dimension.End.Row;
            var nEndRow = 100;

            // initialize the record counters
            var numberOfCountriesAdded = 0;
            var numberOfCitiesAdded = 0;

            // create a Lookup dictionary
            // containing all the countries already existing
            // into the Database (it will be empty on first run)
            var countriesByName = _context.Countries.AsNoTracking().ToDictionary(x => x.Name, StringComparer.OrdinalIgnoreCase);

            // iterates through all rows, skipping the first one
            for (int nRow = 2; nRow <= nEndRow; nRow++)
            {
                var row = worksheet.Cells[nRow, 1, nRow, worksheet.Dimension.End.Column];
                var countryName = row[nRow, 5].GetValue<string>();
                var iso2 = row[nRow, 6].GetValue<string>();
                var iso3 = row[nRow, 7].GetValue<string>();

                // skip this country if it already exists in the database
                if (countriesByName.ContainsKey(countryName))
                    continue;

                // create the Country entity and fill it with xlsx data
                var country = new Country
                {
                    Name = countryName,
                    ISO2 = iso2,
                    ISO3 = iso3
                };

                // add the new country to the DB context

                await _context.Countries.AddAsync(country);

                // store the country in our lookup to retrive its id later on
                countriesByName.Add(countryName, country);

                //increment the counter
                numberOfCountriesAdded++;
            }

            //save all the countries into the Database
            if (numberOfCountriesAdded > 0)
                await _context.SaveChangesAsync();

            // create a Lookup dictionary
            // contain all the cities already existing
            // into the Database (it will be empty on first run)
            var cities = _context.Cities.AsNoTracking().ToDictionary(x => (Name: x.Name, Lat: x.Lat, Lon: x.Lon, CountryId: x.CountryId));

            // iterates through all rows, skipping the first one
            for (int nRow = 2; nRow <= nEndRow; nRow++)
            {
                var row = worksheet.Cells[nRow, 1, nRow, worksheet.Dimension.End.Column];
                var name = row[nRow, 1].GetValue<string>();
                var nameAscii = row[nRow, 2].GetValue<string>();
                var lat = row[nRow, 3].GetValue<decimal>();
                var lon = row[nRow, 4].GetValue<decimal>();
                var countryName = row[nRow, 5].GetValue<string>();

                // retrieve country Id by countryName
                var countryId = countriesByName[countryName].Id;

                // skip this city if it already exists in the database
                if (cities.ContainsKey((Name: name, Lat: lat, Lon: lon, CountryId: countryId)))
                    continue;

                // create a the City entity and fill it with xlsx data
                var city = new City
                {
                    Name = name,
                    Lat = lat,
                    Lon = lon,
                    CountryId = countryId
                };

                // ad the new city to the DB context
                _context.Cities.Add(city);

                //increment the counter
                numberOfCitiesAdded++;

            }

            // save all the cities into the Database
            if (numberOfCitiesAdded > 0)
                await _context.SaveChangesAsync();

            return new JsonResult(new { Cities = numberOfCitiesAdded, Countries = numberOfCountriesAdded });

        }

        [AllowAnonymous] // Overrides [Authorize] set at the class level specifically for this endpoint
        [HttpGet]
        public async Task<ActionResult> CreateDefaultUsers()
        {
            // prevents non-development environments from running this method
            if (!_env.IsDevelopment())
                throw new SecurityException("Not allowed");

            // New edempotency check. Only run if the database is empty
            if (await _context.Users.AnyAsync())
                return new JsonResult(new { message = "Database already contains users... Seeding skipped!" });

            // Set up the default role names
            string role_RegisteredUser = "RegisteredUser";
            string role_Administrator = "Administrator";

            // Create the default roles (if they don't exist yet)
            if (!await _roleManager.RoleExistsAsync(role_RegisteredUser))
                await _roleManager.CreateAsync(new IdentityRole(role_RegisteredUser));
        
            if (!await _roleManager.RoleExistsAsync(role_Administrator))
                await _roleManager.CreateAsync(new IdentityRole(role_Administrator));

            // Create a list to track the newly added users
            var addedUserList = new List<ApplicationUser>();
            
            // Check if the main user already exists
            var email_Admin = "admin@email.com";

            if (await _userManager.FindByNameAsync(email_Admin) == null)
            {
                //Create a new ApplicationUser account for the admin user
                var user_Admin = new ApplicationUser()
                {
                    SecurityStamp = Guid.NewGuid().ToString(),
                    UserName = email_Admin,
                    Email = email_Admin
                };

                // Insert the admin user into the database
                await _userManager.CreateAsync(user_Admin, _configuration["DefaultPasswords:Administrator"]!);

                // Assign the "Registereduser" and "Administrator roles
                await _userManager.AddToRoleAsync(user_Admin, role_RegisteredUser);
                await _userManager.AddToRoleAsync(user_Admin, role_Administrator);

                // Confirm the email and remove lockout
                user_Admin.EmailConfirmed = true;
                user_Admin.LockoutEnabled = false;

                // Add the admin to the added users list

                addedUserList.Add(user_Admin);
            }

            // Check if the standard user already exists
            var email_User = "user@email.com";

            if (await _userManager.FindByNameAsync(email_User) == null)
            {
                // Create a standard Application user account
                var user_User = new ApplicationUser()
                {
                    SecurityStamp = Guid.NewGuid().ToString(),
                    UserName = email_User,
                    Email = email_User
                };

                // Insert the standard user in to the database
                await _userManager.CreateAsync(user_User, _configuration["DefaultPasswords:RegisteredUser"]!);

                // Assign the "RegisteredUser" role
                await _userManager.AddToRoleAsync(user_User, role_RegisteredUser);

                // Confirm the email and remove lockout
                user_User.EmailConfirmed = true;
                user_User.LockoutEnabled = false;

                // Add the standard user to the added users list
                addedUserList.Add(user_User);

            }

            // If we added at least one user, persist the changes into the database
            if (addedUserList.Count > 0)
                await _context.SaveChangesAsync();

            return new JsonResult( new
            {
                addedUserList.Count,
                Users = addedUserList
            });
        }  
    }
}