export const volume1=[
  {
    "title": "Functional pipelines and modern Java",
    "refs": [
      "streams",
      "java"
    ],
    "body": "A reporting pipeline should state which rows survive, how they change and what result is needed. Making those steps explicit helps separate transformations from effects.\n",
    "sections": [
      {
        "ids": [
          "lambdas",
          "functional-interfaces"
        ],
        "heading": "Behavior as a typed value",
        "body": "A lambda gets its target type from context. Predicate<T> tests a value, Function<T,R> transforms it, Consumer<T> performs an effect and Supplier<T> produces a value on demand. A functional interface has one abstract method after the language's exclusions. Default methods can still exist.\n```java\nint threshold = 5;\nPredicate<String> longEnough = s -> s.length() >= threshold;\nFunction<String,String> normalize = String::strip;\n```\nCaptured local variables must be final or effectively final. Capturing a reference does not freeze its referent. A mutable list captured by a parallel operation can still race.\n"
      },
      {
        "ids": [
          "streams",
          "collectors"
        ],
        "heading": "Read a pipeline from both ends",
        "body": "A stream represents traversal of a source. Intermediate operations describe work lazily. A terminal operation initiates traversal. A short-circuiting operation such as findFirst can stop early, while sorted may have to buffer every input before yielding anything.\n```java\nMap<String, Long> counts = rows.stream()\n    .map(String::strip)\n    .filter(s -> !s.isEmpty())\n    .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()));\n```\ngroupingBy accumulates values per key. toMap without a merge function rejects duplicate keys. Choose a merge operation that matches the business rule. Stream.toList returns an unmodifiable list on Java 16 and later. If callers need to append, collect into an explicit ArrayList. Create a new stream for another traversal.\n"
      },
      {
        "ids": [
          "optional"
        ],
        "heading": "Model a missing result",
        "body": "Optional represents zero or one non-null value. map transforms a present value, while flatMap flattens a function already returning Optional. orElse(expensive()) evaluates its argument even on a hit. orElseGet(this::expensive) delays the work until absence.\nA lookup with no match is different from an unavailable data source. Returning empty for both prevents callers from distinguishing a real miss from a failed operation. Prefer a specific exception or an explicit result type for failure. Never return null from an Optional-returning method.\n"
      },
      {
        "ids": [
          "parallel-streams"
        ],
        "heading": "Reduction needs an algebra",
        "body": "Parallel processing splits input, computes partial results and combines them. The identity must work for every partition and the combiner must be associative. Subtraction fails that requirement. Repeated addition of floating-point values can also change the last digits as grouping changes.\nA parallel pipeline can lose time to splitting, ordering and coordination. Blocking a shared worker pool can impair unrelated work. Prefer a sequential pipeline for small inputs and a deliberately sized executor for blocking workloads. Measure on representative data before trading clarity for throughput.\n"
      }
    ]
  }
]
