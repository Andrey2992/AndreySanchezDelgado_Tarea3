# PAW – Tarea 3

Proyecto de Programación Avanzada en Web para administrar tareas mediante una Minimal API de ASP.NET Core y una pantalla en la aplicación PAW.Web.

## Funcionalidades

- Consultar, agregar, editar y eliminar tareas.
- Marcar una tarea como completada o pendiente.
- Consultar el tipo de cambio de Costa Rica desde la interfaz.
  
## Cómo funciona

`PAW.MinimalAPI` expone las rutas de tareas. La lógica está en `TaskService`, registrado mediante inyección de dependencias como `ITaskService`.

Las tareas se guardan en memoria con `ConcurrentDictionary`. Este módulo no utiliza Entity Framework ni una base de datos. **Al reiniciar la API, los cambios se pierden** y vuelven a aparecer las tareas de ejemplo.

`PAW.Web` muestra la pantalla de tareas. El archivo `wwwroot/js/site.js` se comunica con la Minimal API mediante `fetch` para cargar y guardar los datos.

-Andrey Sánchez Delgado

