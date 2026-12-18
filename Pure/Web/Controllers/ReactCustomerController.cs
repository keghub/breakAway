using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Web.Mvc;
using BreakAway.Entities;
using BreakAway.Models.ReactCustomer;
using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;

namespace BreakAway.Controllers
{
    /// <summary>
    /// Serves the React customer app: the pages (all render the same view, so a reload or a typed URL works)
    /// and the JSON endpoints the app calls. The paths of the pages must match the routes in
    /// ReactApp/src/apps/customer/routes.tsx.
    /// </summary>
    public class ReactCustomerController : Controller
    {
        private readonly IRepository _repository;

        public ReactCustomerController(IRepository repository)
        {
            if (repository == null)
            {
                throw new ArgumentNullException("repository");
            }

            _repository = repository;
        }

        // ---- Pages ----

        public ActionResult Index()
        {
            return View("Index");
        }

        public ActionResult Add()
        {
            return View("Index");
        }

        public ActionResult Edit(int id)
        {
            return View("Index");
        }

        // ---- JSON endpoints ----

        [HttpGet]
        public ActionResult List()
        {
            var customers = (from customer in _repository.Customers.AsEnumerable()
                             select new CustomerListItemModel
                             {
                                 Id = customer.Id,
                                 Title = customer.Title,
                                 FirstName = customer.FirstName,
                                 LastName = customer.LastName,
                                 CustomerType = customer.CustomerType.ToString()
                             }).ToArray();

            return CamelCaseJson(customers);
        }

        [HttpGet]
        public ActionResult Get(int id)
        {
            var customer = _repository.Customers.FirstOrDefault(p => p.Id == id);

            if (customer == null)
            {
                return ErrorJson(HttpStatusCode.NotFound, "Not found.");
            }

            return CamelCaseJson(new CustomerModel
            {
                Id = customer.Id,
                FirstName = customer.FirstName,
                LastName = customer.LastName,
                Title = customer.Title,
                CustomerTypeId = (int)customer.CustomerType,
                Notes = customer.Notes,
                PrimaryActivityId = customer.PrimaryActivityId,
                PrimaryDestinationId = customer.PrimaryDestinationId
            });
        }

        [HttpGet]
        public ActionResult Lookups()
        {
            return CamelCaseJson(new LookupsModel
            {
                CustomerTypes = Enum.GetValues(typeof(CustomerType)).Cast<CustomerType>()
                    .Select(type => new OptionModel { Value = (int)type, Text = type.ToString() })
                    .ToArray(),
                Activities = _repository.Activities.AsEnumerable()
                    .Select(activity => new OptionModel { Value = activity.Id, Text = activity.Name })
                    .ToArray(),
                Destinations = _repository.Destinations.AsEnumerable()
                    .Select(destination => new OptionModel { Value = destination.Id, Text = destination.Name })
                    .ToArray()
            });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult Create(SaveCustomerRequest model)
        {
            var invalid = ValidateSaveRequest(model);
            if (invalid != null)
            {
                return invalid;
            }

            var customer = new Customer
            {
                ModifiedDate = DateTime.Now,
                AddDate = DateTime.Now
            };
            Apply(model, customer);

            _repository.Customers.Add(customer);
            _repository.Save();

            return Json(new { success = true, id = customer.Id });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult Update(int id, SaveCustomerRequest model)
        {
            var invalid = ValidateSaveRequest(model);
            if (invalid != null)
            {
                return invalid;
            }

            var customer = _repository.Customers.FirstOrDefault(p => p.Id == id);
            if (customer == null)
            {
                return ErrorJson(HttpStatusCode.NotFound, "Customer with id '" + id + "' was not found");
            }

            Apply(model, customer);
            _repository.Save();

            return Json(new { success = true });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult Delete(int id)
        {
            var customer = _repository.Customers.FirstOrDefault(p => p.Id == id);
            if (customer == null)
            {
                return ErrorJson(HttpStatusCode.NotFound, "Customer with id '" + id + "' was not found");
            }

            _repository.Customers.Delete(customer);
            _repository.Save();

            return Json(new { success = true });
        }

        // ---- Helpers ----

        private ActionResult ValidateSaveRequest(SaveCustomerRequest model)
        {
            if (model == null)
            {
                return ErrorJson(HttpStatusCode.BadRequest, "Request body is required.");
            }

            if (!ModelState.IsValid)
            {
                var messages = ModelState.Values
                    .SelectMany(state => state.Errors)
                    .Select(error => error.ErrorMessage)
                    .Where(message => !string.IsNullOrEmpty(message));

                return ErrorJson(HttpStatusCode.BadRequest, string.Join(" ", messages));
            }

            if (!Enum.IsDefined(typeof(CustomerType), model.CustomerTypeId))
            {
                return ErrorJson(HttpStatusCode.BadRequest, "Customer type is not valid.");
            }

            return null;
        }

        private void Apply(SaveCustomerRequest model, Customer customer)
        {
            customer.FirstName = model.FirstName;
            customer.LastName = model.LastName;
            customer.Title = model.Title;
            customer.CustomerType = (CustomerType)model.CustomerTypeId;
            customer.Notes = model.Notes;
            customer.PrimaryActivity = _repository.Activities.FirstOrDefault(p => p.Id == model.PrimaryActivityId);
            customer.PrimaryDestination = _repository.Destinations.FirstOrDefault(p => p.Id == model.PrimaryDestinationId);
        }

        private ActionResult ErrorJson(HttpStatusCode statusCode, string message)
        {
            Response.StatusCode = (int)statusCode;
            return Json(new { error = message });
        }

        private static ContentResult CamelCaseJson(object obj)
        {
            return new ContentResult
            {
                ContentType = "application/json",
                Content = JsonConvert.SerializeObject(obj, new JsonSerializerSettings
                {
                    ContractResolver = new CamelCasePropertyNamesContractResolver()
                }),
                ContentEncoding = Encoding.UTF8
            };
        }
    }
}
