import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.function.Function;

public class Tracker {
    record Task(int id, String title, boolean done) {
        Task {
            if (id < 1 || title.isBlank() || title.matches("(?s).*[\\t\\r\\n].*"))
                throw new IllegalArgumentException("Invalid task");
        }
        Task finish() { return new Task(id, title, true); }
    }

    static final class Index<K,V> {
        private final Map<K,V> rows = new LinkedHashMap<>();
        private final Function<V,K> key;
        Index(Function<V,K> key) { this.key = key; }
        void add(V item) {
            if (rows.putIfAbsent(key.apply(item), item) != null)
                throw new IllegalArgumentException("Duplicate ID");
        }
        void replace(V item) {
            if (rows.replace(key.apply(item), item) == null)
                throw new NoSuchElementException("Unknown ID");
        }
        V get(K id) { return Optional.ofNullable(rows.get(id)).orElseThrow(); }
        List<V> all() { return List.copyOf(rows.values()); }
    }

    interface Store {
        List<Task> read() throws IOException;
        void save(List<Task> tasks) throws IOException;
    }

    record TextStore(Path file) implements Store {
        public List<Task> read() throws IOException {
            if (Files.notExists(file)) return List.of();
            var result = new ArrayList<Task>();
            int line = 0;
            for (String row: Files.readAllLines(file)) {
                line++;
                String[] p = row.split("\\t",-1);
                try {
                    if (p.length != 3 || !Set.of("true","false").contains(p[1]))
                        throw new IllegalArgumentException();
                    result.add(new Task(Integer.parseInt(p[0]), p[2], Boolean.parseBoolean(p[1])));
                } catch (IllegalArgumentException e) {
                    throw new IOException("Malformed row " + line, e);
                }
            }
            return result;
        }

        public void save(List<Task> tasks) throws IOException {
            Path temp = Files.createTempFile(file.toAbsolutePath().getParent(),"tasks",".tmp");
            try {
                Files.write(temp, tasks.stream().map(t ->
                    t.id()+"\t"+t.done()+"\t"+t.title()).toList());
                Files.move(temp, file, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
            } finally { Files.deleteIfExists(temp); }
        }
    }

    static List<Task> pending(List<Task> tasks) {
        return tasks.stream().filter(t -> !t.done())
            .sorted(Comparator.comparing(Task::title).thenComparingInt(Task::id)).toList();
    }

    static void run(Store store, String... args) throws IOException {
        var tasks = new Index<Integer,Task>(Task::id);
        store.read().forEach(tasks::add);
        if (args.length == 0) throw new IllegalArgumentException("add ID TITLE | finish ID | list");
        switch (args[0]) {
            case "add" -> {
                if (args.length != 3) throw new IllegalArgumentException("Quote the title");
                tasks.add(new Task(Integer.parseInt(args[1]), args[2], false));
            }
            case "finish" -> {
                if (args.length != 2) throw new IllegalArgumentException("finish ID");
                tasks.replace(tasks.get(Integer.parseInt(args[1])).finish());
            }
            case "list" -> { pending(tasks.all()).forEach(System.out::println); return; }
            default -> throw new IllegalArgumentException("Unknown command");
        }
        store.save(tasks.all());
    }

    public static void main(String[] args) throws IOException {
        run(new TextStore(Path.of("tasks.tsv")), args);
    }
}
