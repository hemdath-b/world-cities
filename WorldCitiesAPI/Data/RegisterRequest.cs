// DTO for ApplicationUser registration request
using System.ComponentModel.DataAnnotations;

namespace WorldCitiesAPI.Data
{
    public class RegisterRequest
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = null!;
        [Required]
        public string Username {get; set;} = null!;

        [Required(ErrorMessage = "Password is required.")]
        [StringLength(100, ErrorMessage = "The {0} must be at least {2} and at max {1} characters long.", MinimumLength = 6)]
        [DataType(DataType.Password)]
        public string Password { get; set; } = null!;

        [Required(ErrorMessage = "Confirm Password is required.")]
        [Compare("Password", ErrorMessage = "Both password and confirm password need to match!")]
        [DataType(DataType.Password)]
        public string ConfirmPassword {get; set;} = null!;
    }
}