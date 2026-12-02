using Microsoft.EntityFrameworkCore;
using System.Data.Common;
using System.Reflection;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using WorldCitiesAPI.Controllers;
using WorldCitiesAPI.Data;
using WorldCitiesAPI.Data.Models;
using Xunit;


namespace WorldCitiesAPI.Tests
{
    public class CitiesController_Tests
    {
        /// <summary>
        /// Test the GetCity() Method
        /// </summary>
        // The Fact attribute tells the compiler that this test is always true and doesn't need 
        // input data to pass through
        [Fact] 
        public async Task GetCity()
        {
            // Arrange (Given)
            // todo: define the required assets
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: "WorldCities")
                .Options;
            using var context = new ApplicationDbContext(options);

            context.Add(new City() {
                Id = 1,
                CountryId = 1,
                Lat = 1,
                Lon = 1,
                Name = "TestCity1"
            });
            context.SaveChanges();

            var controller = new CitiesController(context);
            City? city_existing = null;
            City? city_notExisting = null;


            // Act (When)
            // todo: invoke the test
            city_existing = (await controller.GetCity(1)).Value;
            city_notExisting = (await controller.GetCity(2)).Value;
            

            // Assert (Then)
            // todo: verify that conditions are met
            Assert.NotNull(city_existing);
            Assert.Null(city_notExisting);
                
        }   
    }
}