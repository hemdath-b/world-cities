using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorldCitiesAPI.Data;
using WorldCitiesAPI.Data.Models;
using Microsoft.AspNetCore.Authorization;

namespace WorldCitiesAPI.Controllers
{
    // Define the base route and mark as an API controller
    [Route("api/[controller]")] // This means the base URL will be: api/Cities
    [ApiController]
    public class CitiesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        //Dependency injection of the DbContext
        public CitiesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GetCities - GET /api/Cities
        // GetCities - GET /api/Cities/?pageIndex=0&pageSize=10
        // GETCities - GET /ap/Cities/?pageIndex=0&sortColumn=name&sortOrder=asc
        [HttpGet]
        /* public async Task<ActionResult<IEnumerable<City>>> GetCities(int pageIndex = 0, int pageSize = 10)
        {
            // ToListAsync(): Returns an array of all cities from the database and use Include() to load the specific country
            //return await _context.Cities.ToListAsync();

            //returns a certain number of of Cities based on size specified
            return await _context.Cities.Skip(pageIndex * pageSize).Take(pageSize).ToListAsync();


        } */

        // ActionResult<T> acts as a smart wrapper for your API response. 
        // It allows you to return either a specific Data Type (your ApiResult<City>) or an HTTP Status Code (like NotFound()
        public async Task<ActionResult<ApiResult<CityDTO>>>GetCities(
            int pageIndex = 0, 
            int pageSize = 10, 
            string? sortColumn = null, 
            string? sortOrder = null, 
            string? filterColumn = null, 
            string? filterQuery = null
            )
        {
            Serilog.Log.Information("User requested the list of cities.");
            return await ApiResult<CityDTO>.CreateAsync(_context.Cities.AsNoTracking().Select(c => new CityDTO()
            {
                Id = c.Id,
                Name = c.Name,
                Lat = c.Lat,
                Lon = c.Lon,
                CountryId = c.Country!.Id,
                CountryName = c.Country!.Name
            }), pageIndex, pageSize, sortColumn, sortOrder, filterColumn, filterQuery);
            //return await _context.Countries.ToListAsync();
        }

        // GetCity(id) - GET /api/Cities/{id}
        // Returns a JSON object containing a single City
        [HttpGet("{id}")]
        public async Task<ActionResult<City>> GetCity(int id)
        {

            // Finds a single city by its primary key (id)
            var city = await _context.Cities.FindAsync(id);

            if (city == null)
            {
                return NotFound(); // Returns HTTP 404
            }

            return city; // Returns HTTP 200 with City object

        }

        // Put City(id, city) - PUT /api/Cities/{id}
        // Allowing us to modify an existing City
        [Authorize(Roles = "RegisteredUser")]
        [HttpPut("{id}")]
        public async Task<IActionResult> PutCity(int id, City city)
        {

            if (id != city.Id)
            {
                return BadRequest(); // Returns HTTP 400
            }

            // Tell EF Core to update the record in the database
            _context.Entry(city).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync(); // Execute the update command
            }

            catch (DbUpdateConcurrencyException)
            {
                // Check if the city actually exists before thowing an error
                if (!_context.Cities.Any(e => e.Id == id))
                {
                    return NotFound(); // Returns HTTP 404
                }
                else
                {
                    throw;
                }
            }

            return NoContent(); // Returns 204 (Success but no content)
        }

        // PostCity(city) - POST /api/Cities
        // Allows us to add a new City
        [Authorize(Roles = "RegisteredUser")]
        [HttpPost]
        public async Task<ActionResult<City>> PostCity(City city)
        {
            _context.Cities.Add(city);
            await _context.SaveChangesAsync(); // Execute the insert command

            //Returns HTTP 201 creatged, including the new City object and a URL to access it
            return CreatedAtAction(nameof(GetCity), new { id = city.Id }, city);
        }

        [HttpPost]
        [Route("IsDupeCity")]
        public bool IsDupeCity(City city)
        {
            return _context.Cities.Any(
                e => e.Name == city.Name
                && e.CountryId == city.CountryId
                && e.Id != city.Id
            );
        }

        // DeleteCity(id) - DELETE /api/Cities/{id}
        // Allows us to delete an existing City
        [Authorize(Roles = "Administrator")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCity(int id)
        {
            var city = await _context.Cities.FindAsync(id);

            if (city == null)
            {
                return NotFound(); // Returns HTTP 404
            }

            _context.Cities.Remove(city);

            await _context.SaveChangesAsync();

            return NoContent(); // Returns HTTP 204
        }
    }
}
