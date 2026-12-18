using System.ComponentModel.DataAnnotations;

namespace BreakAway.Models.ReactCustomer
{
    /// <summary>Posted by the React UI when creating or updating a customer.</summary>
    public class SaveCustomerRequest
    {
        [Required(ErrorMessage = "First name is required.")]
        public string FirstName { get; set; }

        [Required(ErrorMessage = "Last name is required.")]
        public string LastName { get; set; }

        public string Title { get; set; }

        public int CustomerTypeId { get; set; }

        public string Notes { get; set; }

        [Required(ErrorMessage = "Primary activity is required.")]
        public int? PrimaryActivityId { get; set; }

        [Required(ErrorMessage = "Primary destination is required.")]
        public int? PrimaryDestinationId { get; set; }
    }
}
