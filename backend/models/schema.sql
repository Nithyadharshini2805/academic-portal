-- PostgreSQL Schema for EduLytix

DROP TABLE IF EXISTS Notifications CASCADE;
DROP TABLE IF EXISTS Assignments CASCADE;
DROP TABLE IF EXISTS Attendance CASCADE;
DROP TABLE IF EXISTS Marks CASCADE;
DROP TABLE IF EXISTS Enrollments CASCADE;
DROP TABLE IF EXISTS Courses CASCADE;
DROP TABLE IF EXISTS Students CASCADE;
DROP TABLE IF EXISTS Teachers CASCADE;
DROP TABLE IF EXISTS Users CASCADE;

-- Users
CREATE TABLE Users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'Student' CHECK (role IN ('Admin', 'Teacher', 'Student')),
  status VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Teachers
CREATE TABLE Teachers (
  id SERIAL PRIMARY KEY,
  user_id INT,
  subject VARCHAR(100),
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- Students
CREATE TABLE Students (
  id SERIAL PRIMARY KEY,
  user_id INT,
  department VARCHAR(100),
  year INT,
  hall_ticket VARCHAR(50),
  phone VARCHAR(20),
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- Courses
CREATE TABLE Courses (
  id SERIAL PRIMARY KEY,
  course_name VARCHAR(100) NOT NULL,
  teacher_id INT,
  FOREIGN KEY (teacher_id) REFERENCES Teachers(id) ON DELETE SET NULL
);

-- Enrollments
CREATE TABLE Enrollments (
  id SERIAL PRIMARY KEY,
  student_id INT,
  course_id INT,
  UNIQUE (student_id, course_id),
  FOREIGN KEY (student_id) REFERENCES Students(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES Courses(id) ON DELETE CASCADE
);

-- Marks
CREATE TABLE Marks (
  id SERIAL PRIMARY KEY,
  student_id INT,
  course_id INT,
  marks DECIMAL(5, 2),
  exam_type VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (student_id, course_id, exam_type),
  FOREIGN KEY (student_id) REFERENCES Students(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES Courses(id) ON DELETE CASCADE
);

-- Attendance (date + status based)
CREATE TABLE Attendance (
  id SERIAL PRIMARY KEY,
  student_id INT,
  course_id INT,
  date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'Present' CHECK (status IN ('Present', 'Absent')),
  UNIQUE (student_id, course_id, date),
  FOREIGN KEY (student_id) REFERENCES Students(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES Courses(id) ON DELETE CASCADE
);

-- Assignments
CREATE TABLE Assignments (
  id SERIAL PRIMARY KEY,
  course_id INT,
  teacher_id INT,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  due_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES Courses(id) ON DELETE CASCADE,
  FOREIGN KEY (teacher_id) REFERENCES Teachers(id) ON DELETE CASCADE
);

-- Notifications
CREATE TABLE Notifications (
  id SERIAL PRIMARY KEY,
  user_id INT,
  message TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);
