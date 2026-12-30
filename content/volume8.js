export const volume8=[
  {
    "title": "Algorithms by invariant",
    "refs": [
      "java"
    ],
    "body": "A search algorithm needs an argument for why discarding work is safe. A useful complexity estimate states what grows, what each operation costs and what extra space is retained.\n",
    "sections": [
      {
        "ids": [
          "big-o-notation",
          "linear-search",
          "binary-search"
        ],
        "heading": "Shrink the unknown interval",
        "body": "Big O is an asymptotic upper bound under a stated cost model. A linear search scans up to n elements and needs constant extra space. Binary search discards roughly half the remaining candidates per comparison, but requires an ordered range and cheap positional access for logarithmic time. Sorting for one lookup can cost more than scanning.\n```java\nstatic int lowerBound(int[] a, int target) {\n    int lo = 0, hi = a.length;\n    while (lo < hi) {\n        int mid = lo + (hi - lo) / 2;\n        if (a[mid] < target) lo = mid + 1;\n        else hi = mid;\n    }\n    return lo;\n}\n```\nEverything before lo is smaller than target. Everything from hi onward is at least target. Both branches shrink the unknown interval. Searching [2,4,4,7] for 4 yields 1. Searching for 9 yields the array length, which must be checked before indexing.\n"
      },
      {
        "ids": [
          "two-pointers",
          "sliding-window"
        ],
        "heading": "When a candidate cannot recover",
        "body": "For a sorted array and a target pair sum, start at both ends. If the sum is too small, even the largest remaining partner cannot rescue the left value. Advance left. If too large, retreat right. Each index moves in one direction, so the scan is linear after sorting.\nFor the longest window with sum at most K and nonnegative values, add each new right value and remove left values while over budget. Each element enters and leaves at most once. Negative values break the argument because later additions can restore an invalid interval. Prefix sums retain information about earlier boundaries.\n"
      },
      {
        "ids": [
          "sorting-basics",
          "merge-sort",
          "quick-sort",
          "partition-strategies"
        ],
        "heading": "Choose when to divide the work",
        "body": "Insertion sort shifts larger predecessors to make room for a value. It handles small or nearly ordered ranges well. Merge sort recursively sorts halves and merges ordered runs in linear work per level. A standard array implementation needs linear auxiliary space and O(n log n) time. Taking the left value first on ties preserves stability.\nQuicksort partitions around a pivot first. Random pivots give expected O(n log n) time, but repeated extreme splits can cost quadratic time. A three-way partition groups smaller, equal and larger values so duplicates do not generate repeated subproblems. In-place partitioning still uses call-stack space.\n"
      },
      {
        "ids": [
          "recursion",
          "backtracking",
          "dynamic-programming",
          "greedy-algorithms"
        ],
        "heading": "Decisions, repeated states and safe shortcuts",
        "body": "Recursion needs a smaller problem and a base case. Backtracking adds a choice, explores valid continuations and undoes the choice before trying the next. Forgetting to remove the last element in a permutation generator contaminates sibling branches.\nDynamic programming helps when the same subproblem recurs. For minimum coins define dp[0] = 0 and dp[x] as the minimum reachable dp[x − coin] + 1. Compute smaller amounts first and skip unreachable entries. For m denominations and target T this costs O(mT) time and O(T) memory.\nGreedy algorithms commit to a local choice and require a proof that some optimal answer contains it. With coins 1, 3 and 4, choosing 4 first for amount 6 needs three coins. Two 3s win. That counterexample shows what the greedy decision forgot.\n"
      },
      {
        "ids": [
          "stacks",
          "queues",
          "binary-trees",
          "binary-search-trees",
          "balanced-trees"
        ],
        "heading": "Keep a frontier or an ordered index",
        "body": "A stack removes the newest item. A queue removes the oldest. ArrayDeque supports both. Use push and pop for nested expressions and addLast and removeFirst for work in arrival order. A binary tree permits two children. A binary search tree additionally orders subtrees around the current value. Search cost follows height, so sorted insertions into an ordinary tree can produce a linear chain.\nBalanced search trees restructure links to keep height logarithmic. TreeMap uses a red-black tree and offers ordered range operations. A hash table may be faster for exact matches but does not keep keys ready for an ordered range.\n"
      },
      {
        "ids": [
          "heaps",
          "priority-queues"
        ],
        "heading": "Keep the next extreme accessible",
        "body": "A binary min-heap keeps each parent no larger than either child. Zero-based index i has children 2i+1 and 2i+2. Insertion bubbles up. Removing the root replaces it with the last item and sifts down. PriorityQueue.peek takes constant time. offer and poll cost logarithmic time. Iteration is not sorted.\nTo retain the largest k items, keep a min-heap of size k. Once full, discard incoming values no larger than the root. Otherwise replace the root. This costs O(n log k) for k greater than one and O(k) space. Sorting the final k items is separate.\n"
      },
      {
        "ids": [
          "graphs",
          "breadth-first-search",
          "depth-first-search",
          "topological-sorting",
          "shortest-paths"
        ],
        "heading": "Distance depends on the edge model",
        "body": "An adjacency list uses O(V + E) space. Breadth-first search uses a queue. Mark vertices when enqueuing so two parents cannot schedule the same vertex. The first distance found is minimal for equal positive edge costs. Depth-first search uses a stack or recursion to explore one branch before returning.\n```java\nArrays.fill(distance, -1);\ndistance[start] = 0;\nvar q = new ArrayDeque<Integer>();\nq.add(start);\nwhile (!q.isEmpty()) {\n    int u = q.remove();\n    for (int v : edges.get(u)) {\n        if (distance[v] != -1) continue;\n        distance[v] = distance[u] + 1;\n        q.add(v);\n    }\n}\n```\nFor dependency scheduling remove zero-indegree vertices and decrement their neighbors. Remaining vertices after the queue empties indicate a cycle blocking a full topological order. With adjacency lists these traversals take O(V + E) time.\nDijkstra uses a priority queue of tentative distances for nonnegative weights. Relax an edge when it improves the known distance. With Java PriorityQueue insert a better entry and skip stale entries when removed. A negative edge invalidates the finalization argument.\n"
      }
    ]
  },
  {
    "title": "Building and debugging a Java application",
    "refs": [
      "maven",
      "gradle",
      "git",
      "test"
    ],
    "body": "A reproducible build starts from a clean checkout. Keep compiler settings, dependency versions and verification commands alongside the code so a teammate can reproduce failures outside an IDE.\n",
    "sections": [
      {
        "ids": [
          "git",
          "clean-code",
          "debugging"
        ],
        "heading": "Keep a change explainable",
        "body": "Git separates working files, the staged snapshot and commit history. git diff shows unstaged edits and git diff --staged shows the proposed commit. A branch points to a commit. Merging combines histories. Rebasing replays changes with new commit identities, so coordinate before rewriting shared history.\nStart debugging with a failing input and the earliest violated invariant. Follow the exception cause chain and locate the first application frame. Place a conditional breakpoint before the incorrect state change. Inspect the stack and avoid expressions with side effects in watches. Breakpoints change thread timing, so prefer event traces for intermittent races.\nClean code reduces the number of facts needed to understand an operation. Separate parsing, validation and persistence. Name quantities by unit, such as timeoutMillis. A small commit containing one behavior change makes regression isolation easier.\n"
      },
      {
        "ids": [
          "packages",
          "java-modules",
          "jar-packaging",
          "jlink-and-jpackage"
        ],
        "heading": "From a namespace to a runtime",
        "body": "Packages define a namespace and package-private access. A JAR groups class files and resources. An executable JAR requires a suitable main entry and access to dependencies. A plain JAR does not automatically contain those dependencies.\nSince Java 9, module-info.java can declare requires for dependencies and exports for accessible packages. opens permits reflective access needed by some frameworks. Public types inside an unexported package are still unavailable to ordinary callers in other modules.\njlink assembles a runtime from a module graph. jpackage can build an application image or native installer. Build for the target OS and verify resources, native dependencies and service providers. Reflection-only dependencies may escape static analysis.\n"
      },
      {
        "ids": [
          "maven",
          "gradle"
        ],
        "heading": "Lifecycle versus task graph",
        "body": "Maven describes coordinates, dependencies and plugins in pom.xml. **mvn verify** runs earlier phases of the default lifecycle through verification, including compilation, tests and packaging. Which integration tests execute depends on plugin configuration. Dependency management can supply a version without adding the library.\nGradle constructs a graph of tasks. With the Java plugin, build normally depends on check and assemble. implementation supplies a dependency and testImplementation restricts it to tests. In a java-library project expose dependencies through api when consumers need their types in public signatures.\nUse the project wrapper and pin the toolchain or release target. Inspect conflicts with mvn dependency:tree or Gradle dependencyInsight. A NoSuchMethodError after compilation often means the runtime loaded a different library version.\n"
      },
      {
        "ids": [
          "unit-testing",
          "junit",
          "test-doubles",
          "mockito",
          "integration-testing"
        ],
        "heading": "Which failure can this test observe?",
        "body": "A unit test isolates a behavior with controlled input. JUnit Jupiter discovers @Test methods. Parameterized tests express several boundary cases for one contract. Use assertThrows for a specified exception and inspect the returned exception when the details matter.\n```java\n@Test void repeatedIdsAreRejected() {\n    var index = new Tracker.Index<Integer, Tracker.Task>(Tracker.Task::id);\n    var task = new Tracker.Task(1, \"Read\", false);\n    index.add(task);\n    assertThrows(IllegalArgumentException.class, () -> index.add(task));\n}\n```\nA stub supplies an answer. A fake implements a simpler component. A mock can verify an interaction such as sending one receipt. In Mockito, when(store.find(id)).thenReturn(value) supplies behavior and verify(sender).send(message) checks a call. Verifying every internal interaction can make harmless refactoring break tests.\nA fake cannot establish that a PostgreSQL constraint or HTTP converter works. An integration test exercises a real boundary with known setup and independent cleanup. A passing test against a substitute database may miss vendor-specific SQL.\n"
      }
    ]
  },
  {
    "title": "Terminal and desktop applications",
    "refs": [
      "fx",
      "java"
    ],
    "body": "A task manager can have both a terminal and a desktop interface. Keep raw input and display logic separate from the operation that changes a task.\n",
    "sections": [
      {
        "ids": [
          "cli-applications",
          "local-persistence"
        ],
        "heading": "Parse a command and save it safely",
        "body": "A CLI receives an array of arguments. Check command name and arity before indexing. A quoted task title can remain one argument. Write machine-readable results to standard output and diagnostics to standard error. A nonzero exit status lets scripts detect failure.\nA versioned text format is easy to inspect. Refuse to overwrite a file that failed validation. Two processes reading the same file and replacing it independently can still lose edits even with atomic moves. Restrict the program to one writer or introduce transactional storage.\n"
      },
      {
        "ids": [
          "event-handling",
          "swing",
          "swing-layouts",
          "ui-thread-safety"
        ],
        "heading": "Keep the event loop responsive",
        "body": "An event loop dispatches input and repaint work serially. A file read in a listener blocks later events. Swing uses the Event Dispatch Thread. Create and update controls there, perform slow work in SwingWorker.doInBackground and handle completion in done.\nBorderLayout works well for a toolbar, main view and status area. GridBagLayout supports uneven forms. Layout managers adapt to localization better than fixed coordinates. Pass an immutable snapshot from a worker instead of sharing a mutable list with a table model.\n"
      },
      {
        "ids": [
          "javafx",
          "fxml",
          "property-binding",
          "desktop-styling"
        ],
        "heading": "A scene graph with observable state",
        "body": "Modern OpenJFX modules are separate dependencies. A Stage represents a window, a Scene holds the visible tree and layout panes position controls. Application.start runs on the JavaFX Application Thread. Bind a dependent property when one state should always follow another.\n```java\nvar title = new TextField();\nvar add = new Button(\"Add\");\nadd.disableProperty().bind(title.textProperty().isEmpty());\nvar root = new VBox(8, title, add);\nstage.setScene(new Scene(root, 320, 180));\nstage.show();\n```\nThe binding only checks empty text. The command handler must still reject whitespace. FXML describes object construction and connects controls to controller fields. In a modular app open the controller package to javafx.fxml for reflective access. Use JavaFX CSS classes for presentation and keep domain decisions out of the stylesheet.\n"
      },
      {
        "ids": [
          "desktop-architecture"
        ],
        "heading": "What happens when a background save finishes late?",
        "body": "An application service validates the command and calls a storage interface. The controller displays pending state, disables conflicting actions and schedules work off the UI thread. On success return to the event thread using Platform.runLater in JavaFX or SwingUtilities.invokeLater in Swing.\nA user can switch documents while a save is pending. Include the document identity and revision with each result. Clear the dirty indicator only if both still match. A single global saved flag can otherwise make an edited document look safe to close.\n"
      }
    ]
  }
]
