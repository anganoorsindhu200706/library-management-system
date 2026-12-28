# Library Management System

A beginner-friendly Library Management System built using Spring Boot, MySQL, HTML, CSS, and JavaScript.

## Live Demo

**Live Website:https://library-management-system-production-e74ca6ea.up.railway.app?utm_source=chatgpt.com

**Deployment Platform:** Railway

**Database:** Railway MySQL

## Features

- Dashboard with library statistics
- Add, update, and delete books
- Student registration
- Issue books to students
- Return issued books
- Track available book copies

## Technologies Used

- Java 17
- Spring Boot
- Spring Data JPA
- MySQL 8+
- HTML, CSS, JavaScript
- Maven

## Project Highlights

- Full-stack web application using Spring Boot and MySQL.
- REST APIs for book and student management.
- Database integration using Spring Data JPA.
- Online deployment using Railway.
- Persistent database storage using Railway MySQL.

## Requirements

- Java 17
- Maven 3.6+
- MySQL 8+
- VS Code or another IDE

## Setup Instructions

1. Download or clone this repository.
2. Open the project folder containing `pom.xml` in VS Code.
3. Start MySQL.
4. Set your MySQL password as an environment variable.

For Windows PowerShell:

```powershell
$env:DB_PASSWORD="your_mysql_password"
```

5. Run the application:

```bash
mvn spring-boot:run
```

6. Open your browser and visit:

```text
http://localhost:8080
```

## Database

**Database name:** `library_management`

The database is created automatically if it does not exist and the MySQL user has permission.

## Deployment

This application is deployed using Railway with a Railway MySQL database.

## Developer

Library Management System Project
