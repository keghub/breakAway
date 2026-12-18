using System.Collections.Generic;

namespace BreakAway.Models.ReactCustomer
{
    public class LookupsModel
    {
        public IEnumerable<OptionModel> CustomerTypes { get; set; }

        public IEnumerable<OptionModel> Activities { get; set; }

        public IEnumerable<OptionModel> Destinations { get; set; }
    }
}
