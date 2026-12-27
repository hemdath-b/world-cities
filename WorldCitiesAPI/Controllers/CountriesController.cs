using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Mvc;
using WorldCitiesAPI.Data.Models;
using WorldCitiesAPI.Data;
using Microsoft.AspNetCore.Authorization;


namespace WorldCitiesAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]

    public class CountriesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        // Dependency injection of DbContext
        public CountriesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // HTTP GET api/countries
        [HttpGet]
        public async Task<ActionResult<ApiResult<CountryDTO>>> GetCountries(
            int pageIndex = 0,
            int pageSize = 10,
            string? sortColumn = null,
            string? sortOrder = null,
            string? filterColumn = null,
            string? filterQuery = null)
        {
            
            return await ApiResult<CountryDTO>.CreateAsync(_context.Countries.AsNoTracking().Select(c => new CountryDTO()
            {
                Id = c.Id,
                Name = c.Name,
                ISO2 = c.ISO2,
                ISO3 = c.ISO3,
                TotCities = c.Cities!.Count

            }), pageIndex, pageSize, sortColumn, sortOrder, filterColumn, filterQuery);
    
        }

        //return await ApiResult<Country>.CreateAsync(_context.Countries.AsNoTracking(), pageIndex, pageSize, sortColumn, sortOrder, filterColumn, filterQuery);

        //HTTP GET api/countries/{id}
        // Returns a JSON object containing a single country
        [HttpGet("{id}")]
        public async Task<ActionResult<Country>> GetCountry(int id)
        {

            // Retrieves a country based on it's primary key (id)
            var country = await _context.Countries.FindAsync(id);

            // Checks if the country exists in the database or not
            if (country == null)
            {
                return NotFound(); //404 Error
            }
            
            return country;
        }
        // HTTP Put api/countries/{id}
        // Allowing us to modify an existing country
        [Authorize(Roles = "RegisteredUser")]
        [HttpPut("{id}")]
        public async Task<IActionResult> PutCountry(int id, Country country)
        {

            // Checks if the queried id matches the country's id
            if (id != country.Id)
            {
                return BadRequest(); //HTTP 400
            }

            // Tells EF core to  mark this record as being changed
            _context.Entry(country).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync(); // Executes the command (tells EF to persis the data in the db)
            }

            catch (DbUpdateConcurrencyException)
            {
                // Check if the Country actually exists before throwing the error
                if (!_context.Countries.Any(e => e.Id == id))
                {
                    return NotFound(); // HTTP 404
                }
                else
                {
                    throw;
                }
            }

            return NoContent(); // HTTP 204 success but nothing to return
        }

        // HTTP  POST api/countries
        // Allows us to add a new country
        [Authorize(Roles = "RegisteredUser")]
        [HttpPost]
        public async Task<ActionResult<Country>> PostCountry(Country country)
        {
            _context.Countries.Add(country);

            await _context.SaveChangesAsync(); // Execute the insert command

            // Returns new content created (HTTP 201) with new country object and URL to access it
            return CreatedAtAction(nameof(GetCountry), new { id = country.Id }, country);
        }

        // IsDupeField validator
        [HttpPost]
        [Route("IsDupeField")]
        public bool isDupeField(int countryId, String fieldName, String fieldValue )
        {
            // Default appoach (using strongly-typed LAMBA expressions)
            switch (fieldName)
            {
                case "name": return _context.Countries.Any(c => c.Name == fieldValue && c.Id != countryId);
                case "iso2": return _context.Countries.Any(c => c.ISO2 == fieldValue && c.Id != countryId);
                case "iso3": return _context.Countries.Any(c => c.ISO3 == fieldValue && c.Id != countryId);
                default: return false;
            }

            // Alternate approach (using System.Linq.Dynamic.Core)
            // return (ApiResult<Country>.IsValidProperty(fieldName, true)) ? _context.Countries.Any(string.Format("", fieldName), fieldValue, countryId)
            //: false;
           // modern way for the above line return(ApiResult<Country>.IsValidProperty(fieldName, true)) ? _contextCountries.Any($"{fieldName} == @0 && Id != @1"): false;
         }

        // HTTP DEL api/countries/{id}
        [Authorize(Roles = "Administrator")]
        [HttpDelete("{id}")]
        public async Task<IActionResult>DeleteCountry(int id)
        {
            var country = await _context.Countries.FindAsync(id);

            if (country == null)
            {
                return NotFound(); //HTTP 404
            }

            _context.Countries.Remove(country);

            await _context.SaveChangesAsync();
                
            return NoContent(); //HTTP 204
                         
        }
        
    }


}