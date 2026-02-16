-- Nuevas tablas para la gestión dinámica de cursos y logros
USE training_db;

-- Tabla de cursos
CREATE TABLE IF NOT EXISTS courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(100) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  icon VARCHAR(50),
  color VARCHAR(20)
);

-- Tabla de módulos
CREATE TABLE IF NOT EXISTS modules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_id INT NOT NULL,
  slug VARCHAR(100) NOT NULL,
  title VARCHAR(255) NOT NULL,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  UNIQUE KEY unique_course_module (course_id, slug)
);

-- Tabla de lecciones
CREATE TABLE IF NOT EXISTS lessons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  module_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  video_url VARCHAR(255),
  video_duration INT,
  order_index INT DEFAULT 0,
  FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE
);

-- Tabla de cuestionarios (Quizzes)
CREATE TABLE IF NOT EXISTS quizzes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  module_id INT NOT NULL UNIQUE,
  FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE
);

-- Tabla de preguntas
CREATE TABLE IF NOT EXISTS questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  quiz_id INT NOT NULL,
  question TEXT NOT NULL,
  correct_answer INT NOT NULL, -- índice de la opción correcta
  points INT DEFAULT 10,
  FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);

-- Tabla de opciones de respuesta
CREATE TABLE IF NOT EXISTS question_options (
  id INT AUTO_INCREMENT PRIMARY KEY,
  question_id INT NOT NULL,
  option_text TEXT NOT NULL,
  option_index INT NOT NULL,
  FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

-- Tabla de definiciones de logros
CREATE TABLE IF NOT EXISTS achievement_definitions (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  icon VARCHAR(50),
  color VARCHAR(20),
  image_path VARCHAR(255),
  criteria_type VARCHAR(50), -- e.g., 'score_100', 'speed_demon', 'streak'
  criteria_value VARCHAR(255)
);

-- Insertar logros actuales si no existen
-- Esta tabla actuará como catálogo de logros disponibles
INSERT IGNORE INTO achievement_definitions (id, title, description, icon, color, image_path) VALUES
('first-course', 'Primer Paso', 'Completa tu primera capacitación', 'award', '#4facfe', '/assets/achievements/first-course.png'),
('perfect-score', 'Perfeccionista', 'Obtén 100% en un cuestionario', 'star', '#ffd700', '/assets/achievements/perfect-score.png'),
('all-soft-skills', 'Maestro de Habilidades Blandas', 'Completa todos los módulos de Habilidades Blandas', 'users', '#667eea', '/assets/achievements/all-soft-skills.png'),
('all-security', 'Guardián de la Seguridad', 'Completa todos los módulos de Seguridad de la Información', 'shield', '#f5576c', '/assets/achievements/all-security.png'),
('top-scorer', 'Élite', 'Alcanza el top 3 del ranking', 'trophy', '#ffd700', '/assets/achievements/top-scorer.png'),
('all-courses', 'Completista', 'Completa todas las capacitaciones disponibles', 'check-circle', '#00f2fe', '/assets/achievements/all-courses.png'),
('speed-demon', 'Demonio de la Velocidad', 'Obtén 100% en menos de 1 minuto', 'zap', '#f5576c', '/assets/achievements/speed-demon.png'),
('dedicated-student', 'Estudiante Dedicado', 'Completa 5 módulos sin fallar ningún intento', 'book-open', '#4facfe', '/assets/achievements/dedicated-student.png'),
('night-owl', 'Búho Nocturno', 'Completa un módulo después de las 10 PM', 'moon', '#667eea', '/assets/achievements/night-owl.png'),
('early-bird', 'Madrugador', 'Completa un módulo antes de las 8 AM', 'sun', '#ffd700', '/assets/achievements/early-bird.png'),
('streak-3', 'Racha de Bronce', 'Completa módulos en 3 días diferentes consecutivos', 'flame', '#f5576c', '/assets/achievements/streak-3.png');
