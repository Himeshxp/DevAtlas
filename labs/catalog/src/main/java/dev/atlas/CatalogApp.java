package dev.atlas;

import java.util.*;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@SpringBootApplication
public class CatalogApp {
    public static void main(String[] args) {
        SpringApplication.run(CatalogApp.class, args);
    }
}

record Book(long id, String title) {}
record Request(String title) {}
record Change(long sequence, Book book) {}

@Service
class Catalog {
    private final Map<Long,Book> books = new LinkedHashMap<>();
    private final Map<String,Book> requests = new HashMap<>();
    private final List<Change> events = new ArrayList<>();

    // One monitor protects the idempotency decision and all three writes in this JVM.
    synchronized Book create(String key, String title) {
        if (key.isBlank() || key.length() > 100 || title == null || title.isBlank() || title.length() > 160)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        Book old = requests.get(key);
        if (old != null) {
            if (!old.title().equals(title)) throw new ResponseStatusException(HttpStatus.CONFLICT);
            return old;
        }
        Book book = new Book(books.size()+1L, title);
        books.put(book.id(), book);
        requests.put(key, book);
        events.add(new Change(events.size()+1L, book));
        return book;
    }

    synchronized Book get(long id) {
        Book book = books.get(id);
        if (book == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return book;
    }

    synchronized List<Book> page(long after, int limit) {
        if (after < 0 || limit < 1 || limit > 50) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        return books.values().stream().filter(b -> b.id() > after).limit(limit).toList();
    }

    synchronized List<Change> events() { return List.copyOf(events); }
}

@RestController
@RequestMapping("/books")
class Books {
    private final Catalog catalog;
    Books(Catalog catalog) { this.catalog = catalog; }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Book create(@RequestHeader("Idempotency-Key") String key, @RequestBody Request input) {
        return catalog.create(key, input.title());
    }

    @GetMapping("/{id}")
    Book find(@PathVariable long id) { return catalog.get(id); }

    @GetMapping
    List<Book> page(@RequestParam(defaultValue="0") long after,
                    @RequestParam(defaultValue="20") int limit) {
        return catalog.page(after, limit);
    }
}
