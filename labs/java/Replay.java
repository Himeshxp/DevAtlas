import java.util.*;

// Model redelivery and an atomic projection with immutable snapshots.
class Replay {
    record Event(String id, String account, int delta) {}
    record Projection(Map<String,Integer> balances, Set<String> seen) {
        Projection apply(Event e) {
            if (seen.contains(e.id())) return this;
            var next = new HashMap<>(balances);
            next.merge(e.account(), e.delta(), Math::addExact);
            var ids = new HashSet<>(seen);
            ids.add(e.id());
            return new Projection(Map.copyOf(next), Set.copyOf(ids));
        }
    }
    public static void main(String[] args) {
        var state = new Projection(Map.of(), Set.of());
        var first = new Event("a","member",10);
        for(var e:List.of(first, first, new Event("b","member",-4), first)) state=state.apply(e);
        assert state.balances().get("member")==6;
        assert state.seen().size()==2;
        System.out.println(state);
    }
}
