# Library Management System

A beginner-friendly Library Management System built using Spring Boot, MySQL, HTML, CSS, and JavaScript.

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

```powershell
mvn spring-boot:run
```

6. Open your browser and visit:

`http://localhost:8080`

## Database

Database name: `library_management`

The database is created automatically if it does not exist and the MySQL user has permission.

## Developer

Library Management System Project
