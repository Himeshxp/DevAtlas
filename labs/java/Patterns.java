import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.LongAdder;

class Patterns {
    static <T> void copy(List<? extends T> source, Collection<? super T> target) {
        target.addAll(source);
    }

    static int firstAtLeast(int[] values, int target) {
        int lo = 0, hi = values.length;
        while (lo < hi) {
            int mid = lo + (hi - lo)/2;
            if (values[mid] < target) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    static int distance(List<List<Integer>> edges, int start, int goal) {
        int[] depth = new int[edges.size()];
        Arrays.fill(depth, -1);
        var q = new ArrayDeque<Integer>();
        q.add(start);
        depth[start] = 0;
        while (!q.isEmpty()) {
            int u = q.remove();
            if (u == goal) return depth[u];
            for (int v : edges.get(u)) if (depth[v] == -1) {
                depth[v] = depth[u]+1;
                q.add(v);
            }
        }
        return -1;
    }

    public static void main(String[] args) throws Exception {
        List<Number> numbers = new ArrayList<>();
        copy(List.of(1,2), numbers);
        assert numbers.size() == 2;
        assert firstAtLeast(new int[]{1,3,3,7},3)==1;
        assert firstAtLeast(new int[]{},1)==0;
        var edges = List.of(List.of(1,2),List.of(0),List.of(3),List.<Integer>of());
        assert distance(edges,0,3)==2;
        assert distance(edges,3,1)==-1;
        var counts = new ConcurrentHashMap<String,LongAdder>();
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            var tasks = new ArrayList<CompletableFuture<Void>>();
            for (int i=0; i<1000; i++)
                tasks.add(CompletableFuture.runAsync(() ->
                    counts.computeIfAbsent("hits", k -> new LongAdder()).increment(), executor));
            CompletableFuture.allOf(tasks.toArray(CompletableFuture[]::new)).join();
        }
        assert counts.get("hits").sum() == 1000;
        System.out.println("Pattern checks passed");
    }
}
