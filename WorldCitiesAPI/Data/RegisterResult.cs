namespace WorldCitiesAPI.Data
{
    public class RegisterResult
    {   
        /// <summary>
        /// True if the registration attempt is successful, false otherwise
        /// </summary>
        public Boolean Success {get; set;}
        /// <summary>
        /// Registration attempt result message
        /// </summary>
        public String Message {get; set;} = null!;
    }
}