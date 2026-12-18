using System;
using System.Collections.Generic;
using System.Data.Entity.Infrastructure;
using System.Globalization;
using System.Linq;
using System.Web.Mvc;
using BreakAway.Entities;
using BreakAway.Models.Lodging;

namespace BreakAway.Controllers
{
    public class LodgingController : Controller
    {
        private readonly IRepository _repository;

        public LodgingController(IRepository repository)
        {
            if (repository == null)
            {
                throw new ArgumentNullException("repository");
            }

            _repository = repository;
        }

        public ActionResult Index(string message)
        {
            if (!string.IsNullOrEmpty(message))
            {
                ViewBag.message = message;
            }

            var rows = (from lodging in _repository.Lodgings
                        select new
                        {
                            lodging.Id,
                            lodging.Name,
                            Destination = lodging.Location.Name,
                            ContactTitle = lodging.Contact.Title,
                            ContactFirstName = lodging.Contact.FirstName,
                            ContactLastName = lodging.Contact.LastName
                        }).ToArray();

            var viewModel = new IndexViewModel
            {
                Lodgings = rows.Select(r => new LodgingItem
                {
                    Id = r.Id,
                    Name = r.Name,
                    Destination = r.Destination,
                    ContactName = FormatContactName(r.ContactTitle, r.ContactFirstName, r.ContactLastName)
                }).ToArray()
            };

            return View(viewModel);
        }

        public ActionResult Add()
        {
            var viewModel = new AddViewModel
            {
                Contacts = GetContacts(),
                Destinations = GetDestinations()
            };

            return View(viewModel);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult Add(AddViewModel model)
        {
            if (!ModelState.IsValid)
            {
                model.Contacts = GetContacts();
                model.Destinations = GetDestinations();
                return View("Add", model);
            }

            var lodging = new Lodging
            {
                Name = model.Name,
                ContactId = model.ContactId.Value,
                LocationId = model.LocationId.Value
            };

            _repository.Lodgings.Add(lodging);
            _repository.Save();

            return RedirectToAction("Index", "Lodging", new { message = "Lodging added successfully" });
        }

        public ActionResult Edit(int id, string message)
        {
            if (!string.IsNullOrEmpty(message))
            {
                ViewBag.message = message;
            }

            var lodging = _repository.Lodgings.FirstOrDefault(p => p.Id == id);

            if (lodging == null)
            {
                return RedirectToAction("Index", "Lodging");
            }

            var viewModel = new EditViewModel
            {
                Id = lodging.Id,
                Name = lodging.Name,
                ContactId = lodging.ContactId,
                LocationId = lodging.LocationId,
                Contacts = GetContacts(),
                Destinations = GetDestinations()
            };

            return View(viewModel);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult Edit(EditViewModel model)
        {
            if (!ModelState.IsValid)
            {
                model.Contacts = GetContacts();
                model.Destinations = GetDestinations();
                return View("Edit", model);
            }

            var lodging = _repository.Lodgings.FirstOrDefault(p => p.Id == model.Id);

            if (lodging == null)
            {
                return RedirectToAction("Index", "Lodging", new { message = "Lodging with id '" + model.Id + "' was not found" });
            }

            lodging.Name = model.Name;
            lodging.ContactId = model.ContactId.Value;
            lodging.LocationId = model.LocationId.Value;

            _repository.Save();

            return RedirectToAction("Edit", "Lodging", new { id = lodging.Id, message = "Changes saved successfully" });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult Delete(int id)
        {
            var lodging = _repository.Lodgings.FirstOrDefault(p => p.Id == id);

            if (lodging == null)
            {
                return RedirectToAction("Index", "Lodging");
            }

            try
            {
                _repository.Lodgings.Delete(lodging);
                _repository.Save();
            }
            catch (DbUpdateException)
            {
                return RedirectToAction("Index", "Lodging", new { message = "Can't delete lodging '" + lodging.Name + "', it is in use" });
            }

            return RedirectToAction("Index", "Lodging", new { message = "Lodging deleted successfully" });
        }

        private static string FormatContactName(string title, string firstName, string lastName)
        {
            var name = string.Format("{0} {1}", firstName, lastName);

            return string.IsNullOrEmpty(title) ? name : string.Format("{0} {1}", title, name);
        }

        private IEnumerable<SelectListItem> GetContacts()
        {
            return (from contact in _repository.Contacts.AsEnumerable()
                    orderby contact.LastName, contact.FirstName
                    select new SelectListItem
                    {
                        Value = contact.Id.ToString(CultureInfo.InvariantCulture),
                        Text = contact.FirstName + " " + contact.LastName
                    }).ToArray();
        }

        private IEnumerable<SelectListItem> GetDestinations()
        {
            return (from destination in _repository.Destinations.AsEnumerable()
                    orderby destination.Name
                    select new SelectListItem
                    {
                        Value = destination.Id.ToString(CultureInfo.InvariantCulture),
                        Text = destination.Name
                    }).ToArray();
        }
    }
}
