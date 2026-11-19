using PAW.MinimalAPI.Models;
using PAW.MinimalAPI.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton<ITaskService, TaskService>();
builder.Services.AddCors(options =>
{
    options.AddPolicy("PAW.Web", policy => policy
        .WithOrigins("https://localhost:7076", "http://localhost:5252")
        .AllowAnyHeader()
        .AllowAnyMethod());
});

var app = builder.Build();

app.UseCors("PAW.Web");

app.MapGet("/tasks", (ITaskService service) => Results.Ok(service.GetAll()));

app.MapGet("/tasks/{id:int}", (int id, ITaskService service) =>
{
    var task = service.GetById(id);
    return task is null ? Results.NotFound() : Results.Ok(task);
});

app.MapPost("/tasks", (Tasks task, ITaskService service) =>
{
    if (string.IsNullOrWhiteSpace(task.Title))
        return Results.BadRequest("El título es obligatorio.");

    var created = service.Create(task);
    return Results.Created($"/tasks/{created.Id}", created);
});

app.MapPut("/tasks/{id:int}", (int id, Tasks task, ITaskService service) =>
{
    if (string.IsNullOrWhiteSpace(task.Title))
        return Results.BadRequest("El título es obligatorio.");

    return service.Update(id, task) ? Results.NoContent() : Results.NotFound();
});

app.MapDelete("/tasks/{id:int}", (int id, ITaskService service) =>
    service.Delete(id) ? Results.NoContent() : Results.NotFound());

app.Run();
