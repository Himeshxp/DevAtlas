package dev.store;

import io.micrometer.core.instrument.MeterRegistry;
import jakarta.persistence.*;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.TimeUnit;
import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.dao.DataAccessException;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.*;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@SpringBootApplication
@EnableScheduling
public class StoreApp {
    public static void main(String[] args) { SpringApplication.run(StoreApp.class, args); }

    @Bean NewTopic bookTopic() { return new NewTopic("books", 3, (short)1); }

    @Bean SecurityFilterChain security(HttpSecurity http) throws Exception {
        return http.authorizeHttpRequests(a -> a
                .requestMatchers(HttpMethod.GET,"/books/**","/actuator/health").permitAll()
                .anyRequest().authenticated())
            .httpBasic(Customizer.withDefaults()).build();
    }
}

@Entity
@Table(name="books")
class BookRow {
    @Id Long id;
    String title;
    @Column(name="request_key") String requestKey;
    protected BookRow() {}
}
interface BookRepository extends JpaRepository<BookRow, Long> {
    BookRow findByRequestKey(String requestKey);
}
record Book(long id, String title) {}
record Create(String title) {}

@Service
class Catalog {
    private final JdbcTemplate db;
    private final BookRepository books;
    private final StringRedisTemplate cache;
    private volatile long retryAfter;

    Catalog(JdbcTemplate db, BookRepository books, StringRedisTemplate cache) {
        this.db = db;
        this.books = books;
        this.cache = cache;
    }

    @Transactional
    public Book create(String key, String title) {
        if (key.isBlank() || key.length()>100 || title==null || title.isBlank() || title.length()>160)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        int added = db.update("insert into books(request_key,title) values (?,?) on conflict(request_key) do nothing", key, title);
        BookRow row = books.findByRequestKey(key);
        if (!title.equals(row.title)) throw new ResponseStatusException(HttpStatus.CONFLICT);
        if (added==1) db.update("insert into outbox(book_id) values (?)", row.id);
        return new Book(row.id, row.title);
    }

    Book get(long id) {
        String key = "v1:book:"+id;
        if (System.currentTimeMillis() >= retryAfter) {
            try {
                String title = cache.opsForValue().get(key);
                if (title!=null) return new Book(id,title);
            } catch (DataAccessException unavailable) { retryAfter=System.currentTimeMillis()+10000; }
        }
        BookRow row = books.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (System.currentTimeMillis() >= retryAfter) {
            try { cache.opsForValue().set(key,row.title,Duration.ofMinutes(2)); }
            catch (DataAccessException unavailable) { retryAfter=System.currentTimeMillis()+10000; }
        }
        return new Book(id,row.title);
    }
}

@RestController
class Books {
    private final Catalog catalog;
    private final JdbcTemplate db;
    Books(Catalog catalog, JdbcTemplate db) { this.catalog=catalog; this.db=db; }

    @GetMapping("/csrf") CsrfToken csrf(CsrfToken token) { return token; }

    @PostMapping("/books")
    @ResponseStatus(HttpStatus.CREATED)
    Book create(@RequestHeader("Idempotency-Key") String key,@RequestBody Create body) {
        return catalog.create(key,body.title());
    }

    @GetMapping("/books/{id}") Book get(@PathVariable long id) { return catalog.get(id); }

    @GetMapping("/books")
    List<Book> list(@RequestParam(defaultValue="0") long after,@RequestParam(defaultValue="20") int limit) {
        if (limit<1 || limit>50 || after<0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        return db.query("select id,title from books where id>? order by id limit ?",
            (rs,i)->new Book(rs.getLong(1),rs.getString(2)),after,limit);
    }

    @GetMapping("/indexed/{id}") Boolean indexed(@PathVariable long id) {
        return db.queryForObject("select exists(select 1 from search_books where book_id=?)",Boolean.class,id);
    }
}

@Service
@ConditionalOnProperty(name="relay.enabled",matchIfMissing=true)
class Relay {
    private final JdbcTemplate db;
    private final KafkaTemplate<String,String> producer;
    Relay(JdbcTemplate db,KafkaTemplate<String,String> producer,MeterRegistry metrics) {
        this.db=db;
        this.producer=producer;
        metrics.gauge("books.pending",db,sql->sql.queryForObject("select count(*) from outbox where not sent",Long.class));
    }

    @Scheduled(fixedDelay=2000)
    public void publish() throws Exception {
        for (Book book : db.query("select id,title from books join outbox on id=book_id where not sent order by id limit 20",
                                   (rs,i)->new Book(rs.getLong(1),rs.getString(2)))) {
            producer.send("books",Long.toString(book.id()),book.title()).get(5,TimeUnit.SECONDS);
            db.update("update outbox set sent=true where book_id=?",book.id());
        }
    }
}

@Service
@ConditionalOnProperty(name="index.enabled",matchIfMissing=true)
class SearchProjection {
    private final JdbcTemplate db;
    SearchProjection(JdbcTemplate db) { this.db=db; }

    @KafkaListener(topics="books",groupId="search")
    public void consume(org.apache.kafka.clients.consumer.ConsumerRecord<String,String> record) {
        db.update("insert into search_books(book_id,title) values (?,?) on conflict do nothing",
            Long.parseLong(record.key()),record.value());
    }
}
