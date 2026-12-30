import java.nio.file.*;
import java.io.IOException;
import java.util.*;

public class TrackerTest {
    public static void main(String[] args) throws IOException {
        if (!TrackerTest.class.desiredAssertionStatus()) throw new IllegalStateException("Run with java -ea TrackerTest");
        class MemoryStore implements Tracker.Store {
            List<Tracker.Task> rows = List.of();
            public List<Tracker.Task> read() { return rows; }
            public void save(List<Tracker.Task> tasks) { rows = List.copyOf(tasks); }
        }
        var memory = new MemoryStore();
        Tracker.run(memory, "add", "3", "Learn");
        Tracker.run(memory, "add", "1", "Learn");
        assert Tracker.pending(memory.read()).getFirst().id() == 1;
        assert memory.read().getFirst().id() == 3;
        try { Tracker.run(memory, "finish", "42"); throw new AssertionError(); }
        catch (NoSuchElementException expected) { assert memory.read().size() == 2; }
        try { Tracker.run(memory, "add", "5", "   "); throw new AssertionError(); }
        catch (IllegalArgumentException expected) { assert memory.read().size() == 2; }
        Path path = Files.createTempFile("tracker", ".tsv");
        try {
            var store = new Tracker.TextStore(path);
            Tracker.run(store, "add", "1", "Quiz");
            Tracker.run(store, "add", "2", "Arrays");
            assert Tracker.pending(store.read()).getFirst().id() == 2;
            try {
                Tracker.run(store, "add", "2", "Overwrite");
                throw new AssertionError();
            } catch (IllegalArgumentException expected) {}
            Tracker.run(store, "finish", "2");
            assert Tracker.pending(store.read()).size() == 1;
            assert store.read().getLast().done();
            Files.writeString(path, "1\tmaybe\tJava");
            try { store.read(); throw new AssertionError(); }
            catch (IOException expected) { assert expected.getMessage().endsWith("1"); }
            System.out.println("Tracker checks passed");
        } finally { Files.deleteIfExists(path); }
    }
}
