
package com.example.library.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.library.entity.Book;
import com.example.library.entity.BookIssue;
import com.example.library.entity.Student;
import com.example.library.repository.BookIssueRepository;
import com.example.library.repository.BookRepository;
import com.example.library.repository.StudentRepository;

@RestController
@RequestMapping("/api")
@CrossOrigin
public class LibraryController {

    private final BookRepository books;
    private final StudentRepository students;
    private final BookIssueRepository issues;

    public LibraryController(
            BookRepository b,
            StudentRepository s,
            BookIssueRepository i) {
        books = b;
        students = s;
        issues = i;
    }

    @GetMapping("/books")
    public List<Book> allBooks() {
        return books.findAll();
    }

    @PostMapping("/books")
    public Book addBook(@RequestBody Book b) {

        if (b.getQuantity() == null || b.getQuantity() < 0)
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity must be zero or greater"
            );

        b.setAvailable(b.getQuantity());

        return books.save(b);
    }

    @PutMapping("/books/{id}")
    public Book updateBook(
            @PathVariable Long id,
            @RequestBody Book input) {

        Book b = books.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Book not found"
                ));

        int alreadyOut = b.getQuantity() - b.getAvailable();

        if (input.getQuantity() == null ||
                input.getQuantity() < alreadyOut)
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity cannot be less than books currently issued"
            );

        b.setTitle(input.getTitle());
        b.setAuthor(input.getAuthor());
        b.setCategory(input.getCategory());
        b.setQuantity(input.getQuantity());
        b.setAvailable(input.getQuantity() - alreadyOut);

        return books.save(b);
    }

    @DeleteMapping("/books/{id}")
    public void deleteBook(@PathVariable Long id) {

        Book b = books.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Book not found"
                ));

        if (b.getAvailable() != b.getQuantity())
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete a book while copies are issued"
            );

        books.delete(b);
    }

    @GetMapping("/students")
    public List<Student> allStudents() {
        return students.findAll();
    }

    @PostMapping("/students")
    public Student addStudent(@RequestBody Student s) {

        if (s.getStudentId() == null || s.getStudentId().isBlank())
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Student ID is required"
            );

        if (students.existsByStudentId(s.getStudentId()))
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Student ID already exists"
            );

        return students.save(s);
    }

    @GetMapping("/students/verify/{studentId}")
    public Student verifyStudent(@PathVariable String studentId) {

        return students.findByStudentId(studentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Invalid Student ID"
                ));
    }

    @PostMapping("/issues")
    @Transactional
    public BookIssue issueBook(@RequestBody IssueRequest req) {

        Student s = students.findByStudentId(req.studentId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Invalid Student ID. Book issue denied."
                ));

        Book b = books.findById(req.bookId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Book not found"
                ));

        if (b.getAvailable() < 1)
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No copies available"
            );

        if (issues.existsByStudentIdAndBookIdAndStatus(
                s.getId(), b.getId(), "ISSUED"))
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This student already has this book issued"
            );

        b.setAvailable(b.getAvailable() - 1);
        books.save(b);

        BookIssue issue = new BookIssue();

        issue.setBook(b);
        issue.setStudent(s);
        issue.setIssueDate(LocalDate.now());
        issue.setDueDate(LocalDate.now().plusDays(14));
        issue.setStatus("ISSUED");
        issue.setFine(0.0);

        return issues.save(issue);
    }

    @GetMapping("/issues")
    public List<BookIssue> allIssues() {
        return issues.findAll();
    }

    @PostMapping("/issues/{id}/return")
    @Transactional
    public BookIssue returnBook(@PathVariable Long id) {

        BookIssue issue = issues.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Issue record not found"
                ));

        if (!"ISSUED".equals(issue.getStatus()))
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Book already returned"
            );

        LocalDate today = LocalDate.now();

        issue.setReturnDate(today);
        issue.setStatus("RETURNED");

        long lateDays = Math.max(
                0,
                java.time.temporal.ChronoUnit.DAYS.between(
                        issue.getDueDate(),
                        today
                )
        );

        issue.setFine(lateDays * 2.0);

        Book b = issue.getBook();
        b.setAvailable(b.getAvailable() + 1);

        books.save(b);

        return issues.save(issue);
    }

    public record IssueRequest(String studentId, Long bookId) {
    }
}
