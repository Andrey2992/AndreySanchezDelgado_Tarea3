using System.Collections.Concurrent;
using PAW.MinimalAPI.Models;

namespace PAW.MinimalAPI.Services;

public interface ITaskService
{
    IEnumerable<Tasks> GetAll();
    Tasks? GetById(int id);
    Tasks Create(Tasks task);
    bool Update(int id, Tasks task);
    bool Delete(int id);
}

public class TaskService : ITaskService
{
    private readonly ConcurrentDictionary<int, Tasks> _tasks = new();
    private int _nextId;

    public TaskService()
    {
        Create(new Tasks { Title = "Revisar la semana 5" });
        Create(new Tasks { Title = "Probar el Minimal API", IsCompleted = true });
    }

    public IEnumerable<Tasks> GetAll() => _tasks.Values.OrderBy(task => task.Id);

    public Tasks? GetById(int id) => _tasks.GetValueOrDefault(id);

    public Tasks Create(Tasks task)
    {
        task.Id = Interlocked.Increment(ref _nextId);
        _tasks[task.Id] = task;
        return task;
    }

    public bool Update(int id, Tasks task)
    {
        if (!_tasks.ContainsKey(id)) return false;
        task.Id = id;
        _tasks[id] = task;
        return true;
    }

    public bool Delete(int id) => _tasks.TryRemove(id, out _);
}
