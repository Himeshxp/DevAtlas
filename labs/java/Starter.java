import java.util.*;

class Starter {
    record Task(int id, String title, boolean done) {}

    static List<Task> pending(List<Task> tasks) {
        // Return open tasks sorted by title, then ID. Preserve input order in the original.
        throw new UnsupportedOperationException("Your turn");
    }

    public static void main(String[] args) {
        var a = new Task(3, "Learn", false);
        var b = new Task(2, "Learn", false);
        var c = new Task(1, "Done", true);
        var data = List.of(a,b,c);
        assert pending(data).equals(List.of(b,a));
        assert pending(List.of()).isEmpty();
    }
}
