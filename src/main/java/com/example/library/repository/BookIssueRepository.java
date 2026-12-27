
package com.example.library.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.library.entity.BookIssue;

public interface BookIssueRepository extends JpaRepository<BookIssue, Long> {

    List<BookIssue> findByStatus(String status);

    boolean existsByStudentIdAndBookIdAndStatus(
            Long studentId,
            Long bookId,
            String status
    );
}
