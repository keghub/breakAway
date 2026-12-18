namespace BreakAway.Models.Lodging
{
    public class IndexViewModel
    {
        public LodgingItem[] Lodgings { get; set; }
    }

    public class LodgingItem
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Destination { get; set; }
        public string ContactName { get; set; }
    }
}
