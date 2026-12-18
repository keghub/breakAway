using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using BreakAway.Entities;

namespace BreakAway.Models.Customer
{
    public class EditViewModel
    {
        public int Id { get; set; }

        public string FirstName { get; set; }

        public string LastName { get; set; }

        public string Title { get; set; }

        public int CustomerTypeId { get; set; }

        public IEnumerable<SelectListItem> CustomerTypes { get; set; }

        public string Notes { get; set; }

        [Required]
        public int? PrimaryActivityId { get; set; }

        public IEnumerable<SelectListItem> Activities { get; set; }

        [Required]
        public int? PrimaryDestinationId { get; set; }

        public IEnumerable<SelectListItem> Destinations { get; set; }
    }
}