using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Moq;
using WorldCitiesAPI.Controllers;
using WorldCitiesAPI.Data;
using WorldCitiesAPI.Data.Models;

namespace WorldCitiesAPI.Tests
{
    public class SeedController_Tests
    {
        //Fact attribute tells the test runner that this method is a standalone unit test. 
        //Run it when the test suite executes."

        /// <summary>
        /// Test the CreateDefaultUsers() Method
        /// </summary>
        [Fact]
        public async Task CreateDefaultUsers()
        {
            // Arrange (create the mock (and non-mock) instances required to perform the actual test)
            // Create the option instances required by ApplicaitonDbContext
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: "WorldCities")
                .Options;
            
            // create a IWebHost environment mock intance
            // 1. Declare it as a Mock<IWebHostEnvironment> using 'new'
            var mockEnv = new Mock<IWebHostEnvironment>();

            // 2. Setup works correctly on the mock wrapper
            mockEnv.Setup(m => m.EnvironmentName).Returns("Development");

            //create a IConfiguration mock instance
            var mockConfiguration = new Mock<IConfiguration>();
            mockConfiguration.SetupGet(x => x[It.Is<string>(s => s =="DefaultPasswords:RegisteredUser")]).Returns("M0ckPa$$word");
            mockConfiguration.SetupGet(x => x[It.Is<string>(s => s =="DefaultPasswords:Administrator")]).Returns("M0ckPa$$word");
            
            // Create an ApplicationDbContext instance using in-memory DB
            using var context =  new ApplicationDbContext(options);
            // Create a RoleManager instance 
            var roleManager = IdentityHelper.GetRoleManager(new RoleStore<IdentityRole>(context));
            // Create a UserManager instance
            var userManager = IdentityHelper.GetUserManager(new UserStore<ApplicationUser>(context));
            // Create a SeedController instance. Pass mockEnv.Object into the controller
            var controller = new SeedController(context, roleManager, userManager, mockEnv.Object, mockConfiguration.Object);

            // Define the variables for the users we want to test 
            ApplicationUser? user_Admin = null;
            ApplicationUser? user_User = null;
            ApplicationUser? user_NotExisting = null;

            // Act (execute the test and attempt to retrieve the resulting (created) users to confirm the result)
            // Execute the SeedController's CreateDefaultUsers() method
            // to create the default users (and roles) in the in-memory database
            var result = await controller.CreateDefaultUsers();

            //retrieve the users from the in-memory database 
            user_Admin = await userManager.FindByNameAsync("admin@email.com");
            user_User = await userManager.FindByNameAsync("user@email.com");
            user_NotExisting = await userManager.FindByNameAsync("notexisting@email.com");

            // Assert (Evalute the expected outcome)
            Assert.NotNull(user_Admin);
            Assert.NotNull(user_User);
            Assert.Null(user_NotExisting);
        }
    }
}