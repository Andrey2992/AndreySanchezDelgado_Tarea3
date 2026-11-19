using Microsoft.AspNetCore.Mvc;

namespace PAW.Web.Controllers;

public class TasksController : Controller
{
    public IActionResult Index() => View();
}
