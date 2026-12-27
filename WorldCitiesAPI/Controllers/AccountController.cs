using System.IdentityModel.Tokens.Jwt;
using Microsoft.AspNetCore.Identity;
using WorldCitiesAPI.Data;
using WorldCitiesAPI.Data.Models;
using Microsoft.AspNetCore.Mvc;


// This controller handles user authentication and login functionality.
namespace WorldCitiesAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AccountController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly JwtHandler _jwtHandler;

        public AccountController(ApplicationDbContext context, UserManager<ApplicationUser> userManager, JwtHandler jwtHandler)
        {
            _context = context;
            _userManager = userManager;
            _jwtHandler = jwtHandler;
        }


        [HttpPost("Login")]
        public async Task<IActionResult> Login(LoginRequest loginRequest)
        {
            var user = await _userManager.FindByEmailAsync(loginRequest.Email);
            if (user == null || !await _userManager.CheckPasswordAsync(user, loginRequest.Password))
            {
                return Unauthorized(new LoginResult()
                {
                    Success = false,
                    Message = "Invalid email or password.",
                });
            }

            var secToken = await _jwtHandler.GetTokenAsync(user);
            var jwt = new JwtSecurityTokenHandler().WriteToken(secToken);
            return Ok(new LoginResult()
            {
                Success = true,
                Message = "Login successful.",
                Token = jwt
            });
        }

        [HttpPost("Register")]
        public async Task<IActionResult> Register(RegisterRequest registerRequest)
        {

            if (registerRequest.Password != registerRequest.ConfirmPassword)
            {
                return BadRequest(new RegisterResult()
                {
                    Success = false,
                    Message = "Passwords do not match.",
                });
            }

            var user = new ApplicationUser
            {
                UserName = registerRequest.Username,
                Email = registerRequest.Email,
            };

            var result = await _userManager.CreateAsync(user, registerRequest.Password);
            if (!result.Succeeded)
            {
                return BadRequest(new RegisterResult()
                {
                    Success = false,
                    Message = result.Errors.FirstOrDefault()?.Description ?? "Registration failed."
                });
            }
            await _userManager.AddToRoleAsync(user, "RegisteredUser");

            return Ok(new RegisterResult()
            {
                Success = true,
                Message = "Registration successful."
            });
        }
    }
}