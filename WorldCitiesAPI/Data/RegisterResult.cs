namespace WorldCitiesAPI.Data
{
    public class RegisterResult
    {   
        /// <summary>
        /// True if the registration attempt is successful, false otherwise
        /// </summary>
        Boolean success {get; set;}
        /// <summary>
        /// Registration attempt result message
        /// </summary>
        String message {get; set;} = null!;
    }
}