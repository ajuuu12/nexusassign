-- Library queries
SELECT title FROM books WHERE copies > 3 ORDER BY title;
SELECT COUNT(*) FROM members WHERE joined >= '2025-07-01';
SELECT m.name, b.title FROM members m, books b, loans l WHERE l.member_id = m.id AND l.book_id = b.id;
SELECT b.title, COUNT(*) AS times FROM loans l JOIN books b ON b.id = l.book_id GROUP BY b.title;
SELECT name FROM members WHERE id NOT IN (SELECT member_id FROM loans);
