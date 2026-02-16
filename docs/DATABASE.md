# Documentación de Base de Datos: training_db

Este documento detalla la estructura física y lógica de la base de datos utilizada para el sistema de capacitaciones y gamificación.

## Diagrama Entidad-Relación (ERD)

```mermaid
erDiagram
    users ||--o{ user_assignments : matches
    users ||--o{ user_progress : tracks
    users ||--o{ scores : achieves
    users ||--o{ achievements : unlocks
    
    courses ||--o{ modules : contains
    courses ||--o{ user_assignments : assigned_to
    
    modules ||--o{ lessons : has
    modules ||--o{ quizzes : includes
    
    quizzes ||--o{ questions : contains
    questions ||--o{ question_options : provides

    achievement_definitions ||--o{ achievements : defines

    users {
        int id PK
        string username
        string nombres
        string email
        enum role
        boolean is_verified
    }

    courses {
        int id PK
        string slug UK
        string title
        text description
    }

    modules {
        int id PK
        int course_id FK
        string slug
        string title
    }

    user_assignments {
        int id PK
        int user_id FK
        int course_id FK
        timestamp assigned_at
    }
```

## Diccionario de Datos

### 1. Gestión de Usuarios
- **`users`**: Almacena los datos de identidad y acceso.
  - `role`: 'admin', 'auditor', 'user'.
  - `is_verified`: Estado de cuenta activa.

### 2. Catálogo de Cursos
- **`courses`**: Cabecera principal de las capacitaciones.
- **`modules`**: Unidades de aprendizaje dentro de un curso.
- **`lessons`**: Contenido educativo (texto/video).
- **`quizzes`**, **`questions`**, **`question_options`**: Sistema de evaluación.

### 3. Sistema de Asignación y Seguimiento
- **`user_assignments`**: Tabla clave que vincula el personal con su Plan de Carrera.
- **`user_progress`**: Registro de módulos completados.
- **`scores`**: Historial de calificaciones obtenidas en cuestionarios.

### 4. Gamificación
- **`achievement_definitions`**: Catálogo de medallas configurables (iconos, criterios).
- **`achievements`**: Medallas obtenidas por cada usuario.

---
> [!NOTE]
> La base de datos utiliza una mezcla de IDs numéricos para integridad referencial y Slugs (cadenas únicas) para compatibilidad con las URLs del frontend.
