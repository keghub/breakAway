namespace BreakAway.Models.ReactCustomer
{
    public class CustomerModel
    {
        public int Id { get; set; }

        public string FirstName { get; set; }

        public string LastName { get; set; }

        public string Title { get; set; }

        public int CustomerTypeId { get; set; }

        public string Notes { get; set; }

        public int? PrimaryActivityId { get; set; }

        public int? PrimaryDestinationId { get; set; }
    }
}
