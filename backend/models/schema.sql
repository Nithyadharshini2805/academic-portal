CREATE DATABASE IF NOT EXISTS edulytix;
USE edulytix;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS Notifications, Assignments, Attendance, Marks, Enrollments, Courses, Students, Teachers, Users;
SET FOREIGN_KEY_CHECKS = 1;

-- Users
CREATE TABLE Users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('Admin', 'Teacher', 'Student') DEFAULT 'Student',
  status ENUM('Active', 'Inactive') DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Teachers
CREATE TABLE Teachers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  subject VARCHAR(100),
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- Students
CREATE TABLE Students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  department VARCHAR(100),
  year INT,
  hall_ticket VARCHAR(50),
  phone VARCHAR(20),
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- Courses
CREATE TABLE Courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_name VARCHAR(100) NOT NULL,
  teacher_id INT,
  FOREIGN KEY (teacher_id) REFERENCES Teachers(id) ON DELETE SET NULL
);

-- Enrollments
CREATE TABLE Enrollments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT,
  course_id INT,
  UNIQUE KEY unique_enrollment (student_id, course_id),
  FOREIGN KEY (student_id) REFERENCES Students(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES Courses(id) ON DELETE CASCADE
);

-- Marks
CREATE TABLE Marks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT,
  course_id INT,
  marks DECIMAL(5, 2),
  exam_type VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES Students(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES Courses(id) ON DELETE CASCADE
);

-- Attendance (date + status based)
CREATE TABLE Attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT,
  course_id INT,
  date DATE NOT NULL,
  status ENUM('Present', 'Absent') DEFAULT 'Present',
  UNIQUE KEY unique_attendance (student_id, course_id, date),
  FOREIGN KEY (student_id) REFERENCES Students(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES Courses(id) ON DELETE CASCADE
);

-- Assignments
CREATE TABLE Assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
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
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  message TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);
