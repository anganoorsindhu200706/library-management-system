# Library Management System

Beginner-friendly Spring Boot + MySQL + HTML/CSS/JavaScript application.

## Requirements
- Java 17
- Maven 3.6+
- MySQL 8+
- VS Code (or another IDE)

## Setup
1. Extract the ZIP.
2. Open the extracted `library-management-system` folder in VS Code.
3. Start MySQL.
4. Open `src/main/resources/application.properties` and replace `CHANGE_ME` with your MySQL root password. If your MySQL username is not `root`, update that too.
5. The app creates the `library_management` database automatically (if the MySQL user has permission).
6. In the project root terminal run:
   - Windows PowerShell: `mvnw.cmd spring-boot:run` (if Maven Wrapper exists) or `mvn spring-boot:run`
7. Open `http://localhost:8080`.

## First-use workflow
1. Open Students and register a student with a college ID such as `STU101`.
2. Open Books and add a book with its quantity.
3. Open Issue / Return and verify the student ID.
4. After verification, issue a selected book.
5. Return it from the Issue Records table. Fine is ₹2 per overdue day.

## Notes
- Book issue is permitted only when Student ID exists in the database.
- A student cannot issue the same book twice while its issue status is `ISSUED`.
- This starter project has no authentication/login security yet; add it before real deployment.
