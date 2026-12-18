using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Web.Mvc;

namespace BreakAway.Models.Lodging
{
    public class EditViewModel
    {
        public int Id { get; set; }

        [Required, StringLength(50)]
        public string Name { get; set; }

        [Required(ErrorMessage = "Please select a contact")]
        public int? ContactId { get; set; }

        public IEnumerable<SelectListItem> Contacts { get; set; }

        [Required(ErrorMessage = "Please select a destination")]
        public int? LocationId { get; set; }

        public IEnumerable<SelectListItem> Destinations { get; set; }
    }
}
