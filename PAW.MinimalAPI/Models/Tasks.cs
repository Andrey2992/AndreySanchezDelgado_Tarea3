namespace PAW.MinimalAPI.Models;

public class Tasks
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public bool IsCompleted { get; set; }
}
