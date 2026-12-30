export const volume0=[
  {
    "title": "From values to methods",
    "refs": [
      "java"
    ],
    "body": "A checkout terminal reads prices in cents and prints a total. Follow a value from input to output and notice where Java checks a type, where it performs a conversion, and where business rules still belong to you.\n",
    "sections": [
      {
        "ids": [
          "your-first-java-program",
          "variables-and-types",
          "operators"
        ],
        "heading": "Expressions have types",
        "body": "A declaration fixes which operations the compiler accepts. In **long total = price * quantity**, two int operands multiply as int before assignment. Start with a long operand or call Math.multiplyExact when overflow must stop the computation. Arithmetic on byte and short normally promotes them to int. A cast can discard information.\nEquality on primitive numbers compares values after numeric promotion. On references, == asks whether both point to the same object. Use Objects.equals for nullable strings. Short-circuit && is useful in **s != null && !s.isBlank()** because the second expression is skipped when the first fails. A single & evaluates both.\n"
      },
      {
        "ids": [
          "control-flow"
        ],
        "heading": "Choose a branch and prove a loop terminates",
        "body": "Use if for ordered conditions and switch for a set of distinct cases. In Java 21 a switch expression can return a value directly. Arrow cases avoid accidental fall-through. An exhaustive enum switch also makes adding a new constant visible at the next compile.\n```java\nint fee = switch (delivery) {\n    case \"pickup\" -> 0;\n    case \"standard\" -> 50;\n    default -> throw new IllegalArgumentException(delivery);\n};\n```\nAn indexed loop is useful when position matters. A for-each loop avoids an index entirely. A while loop fits input with no known length. Check what changes on every path through a while loop, including continue. Skipping the update can turn one malformed row into an infinite loop.\n"
      },
      {
        "ids": [
          "methods"
        ],
        "heading": "Define a contract before extracting a method",
        "body": "A parameter is a new variable initialized with a copy of the caller's value. Changing a parameter cannot rebind the caller's variable. If the copy is a reference, mutating the referenced object is visible to both. Java passes both primitives and references by value.\n```java\nstatic long total(int[] cents) {\n    long sum = 0;\n    for (int price : cents) {\n        if (price < 0) throw new IllegalArgumentException(\"negative price\");\n        sum += price;\n    }\n    return sum;\n}\n```\nThe empty array yields zero. The input remains unchanged. These are observable parts of the contract. Overload resolution uses declared argument types at compile time, and return type alone cannot distinguish two overloads. A static helper needs no object state.\n"
      },
      {
        "ids": [
          "arrays"
        ],
        "heading": "Fixed capacity and real bounds",
        "body": "An array stores a fixed count of components of one declared type. Index zero is the first entry and length is one past the last. A reference array begins with null entries. A two-dimensional array is an array of references to rows, so rows may have different lengths.\nTo insert at the front, shift existing entries and ensure spare capacity. Copying n elements takes linear time even when System.arraycopy performs the work efficiently. Arrays.copyOf can change capacity by creating a new array. For reference elements it copies the references. A mutable object remains shared.\n"
      },
      {
        "ids": [
          "strings",
          "regular-expressions"
        ],
        "heading": "Text is more than an array of characters",
        "body": "String is immutable. The expression s.trim() returns a result that must be used. For repeated appends in a loop, a StringBuilder avoids allocating a succession of increasingly large results. Java indexes strings by UTF-16 code unit, so a supplementary character occupies two positions. codePoints() handles Unicode code points but a displayed grapheme may still span several.\nUse String.equals for exact text. A regular expression describes a pattern. matches must match the whole input while Matcher.find searches for a subsequence. String.split takes a regex, so use Pattern.quote for an arbitrary literal delimiter and a negative limit to keep trailing empty fields. Compile a repeated pattern once. Nested ambiguous repetitions can make malformed input very expensive.\n"
      },
      {
        "ids": [
          "date-and-time"
        ],
        "heading": "Choose a clock and a calendar",
        "body": "Use Instant for an event on a timeline, LocalDate for a birthday, and ZonedDateTime when a regional time zone determines the result. Adding a calendar day across a daylight-saving transition can differ from adding 24 hours. Parse an offset or zone at the boundary instead of relying on the machine default. Inject a Clock when logic depends on the current time.\n"
      }
    ]
  },
  {
    "title": "Objects that can change independently",
    "refs": [
      "java"
    ],
    "body": "A ticket kiosk initially prints paper receipts. Adding email should leave the pricing rules untouched. Follow the difference between changing state, choosing behavior and enforcing a rule.\n",
    "sections": [
      {
        "ids": [
          "classes-and-objects",
          "encapsulation",
          "access-modifiers"
        ],
        "heading": "Own the invariant",
        "body": "A class combines fields, constructors and operations. An object is a particular instance. Encapsulation means callers cannot bypass the object's rules. A private balance with an unrestricted setter still permits negative balances. A debit operation can validate the amount and reject insufficient funds before committing a change.\nReturn a copy of a mutable internal collection or a read-only projection. List.copyOf freezes the membership of the snapshot but does not make the contained objects immutable. Choose immutable elements too when callers must never change the observed data.\n"
      },
      {
        "ids": [
          "interfaces",
          "polymorphism"
        ],
        "heading": "One contract, several implementations",
        "body": "An interface describes what the caller can rely on. A variable of interface type may refer to any conforming object. At runtime an overridden instance method is selected from the actual receiver. The compiler still restricts calls to methods visible through the declared type.\n```java\ninterface Receipt { void send(String text); }\n\nrecord Checkout(Receipt receipt) {\n    void complete(int cents) {\n        if (cents < 0) throw new IllegalArgumentException();\n        receipt.send(\"Paid \" + cents);\n    }\n}\n```\nA Checkout constructed with System.out::println sends text to the console. The same caller can supply an email adapter. Decide what send returning normally promises. Enqueuing delivery and confirming receipt are different contracts.\n"
      },
      {
        "ids": [
          "inheritance",
          "abstract-classes"
        ],
        "heading": "When sharing implementation constrains the model",
        "body": "A subclass inherits accessible behavior and can override eligible instance methods. Constructors are not inherited. The superclass constructor executes before subclass initialization completes, so calling overridable behavior there can expose partially initialized state.\nAn abstract class can own constructor requirements and instance state, and leave selected methods abstract. An interface can offer default behavior without per-instance fields. Use an abstract base when every subtype shares a lifecycle. Java permits one direct superclass and multiple implemented interfaces.\n"
      },
      {
        "ids": [
          "composition",
          "design-patterns",
          "solid-principles"
        ],
        "heading": "Follow the reason for a change",
        "body": "Checkout contains a Receipt. That composition also implements Strategy, because the delivery policy can vary independently. A decorator can record latency around an existing Receipt by implementing the same interface and forwarding the call. A factory can select an implementation once at startup.\nSOLID gives five diagnostic questions. Does pricing change for unrelated reasons? Can another delivery method be added without editing each caller? Can every implementation honor the promised behavior? Must a printer implement an unused email method? Does checkout depend directly on a vendor client? These correspond to single responsibility, open/closed, substitution, interface segregation and dependency inversion. Avoid adding a layer when no actual variation or boundary exists.\n"
      },
      {
        "ids": [
          "records",
          "sealed-classes",
          "enums"
        ],
        "heading": "Close a domain deliberately",
        "body": "An enum represents a finite list of instances such as OPEN and PAID. A record represents data and supplies accessors, component-based equality and a constructor. Its fields are final, but its components may reference mutable values. Validate and defensively copy collections in the compact constructor.\nA sealed interface restricts its direct implementations. Records became permanent in Java 16 and sealed types in 17. Java 21 pattern matching for switch lets a caller handle all permitted cases explicitly.\n```java\nsealed interface Result permits Paid, Declined {}\nrecord Paid(int cents) implements Result {}\nrecord Declined(String reason) implements Result {}\n\nstatic String display(Result r) {\n    return switch (r) {\n        case Paid p -> \"Paid \" + p.cents();\n        case Declined d -> d.reason();\n    };\n}\n```\n"
      }
    ]
  },
  {
    "title": "Generics and collection design",
    "refs": [
      "java",
      "maps"
    ],
    "body": "A catalog needs stable item identity, fast lookup and a view ordered by price. Those are separate decisions. A collection's type tells you what operations are legal. Its implementation determines how those operations scale.\n",
    "sections": [
      {
        "ids": [
          "generics"
        ],
        "heading": "Why List<Integer> cannot stand in for List<Number>",
        "body": "If that assignment were legal, a second caller could insert a Double into the original list. The compiler rejects it because generic lists are invariant. A bounded wildcard trades some operations for flexibility. A producer of an unknown subtype of Number can supply a Number. Its exact type is unknown, so adding an arbitrary Integer is unsafe. A consumer of some supertype of Integer accepts Integer values, but reads are generally typed as Object.\n```java\nstatic <T> void transfer(List<? extends T> from,\n                         Collection<? super T> to) {\n    for (T value : from) to.add(value);\n}\n```\nThe type parameter binds the two arguments. Copying from List<Integer> to List<Number> works without weakening either declaration. Use a named type parameter when positions must agree. Use a wildcard for a single unknown position. An extends view can still be cleared if the underlying collection supports it.\nMost parameterized types share one runtime class through erasure. The compiler checks uses and inserts casts where required. You cannot test instanceof List<String> on an arbitrary Object. Check List<?> and validate elements at the input boundary. Raw collections postpone type failures until a later read.\n"
      },
      {
        "ids": [
          "collections",
          "lists",
          "linked-lists"
        ],
        "heading": "Choose a sequence by access pattern",
        "body": "List preserves position and permits duplicates. ArrayList uses a backing array. Index access is constant time and appending is amortized constant time because occasional growth copies many elements. Inserting in the middle shifts a suffix. A pre-sized list reduces resizing when an upper bound is known.\nA LinkedList stores nodes with neighbor links. Relinking through an already-positioned iterator is cheap, but finding index i still involves walking from one end. Indexed iteration can therefore become quadratic. ArrayDeque usually fits a queue better when nulls are unnecessary. List.of creates an unmodifiable list while Arrays.asList creates a fixed-size view backed by the supplied array.\n"
      },
      {
        "ids": [
          "sets",
          "equality-and-hashing"
        ],
        "heading": "A stable definition of sameness",
        "body": "Set rejects duplicates according to its equality policy. For a hash-based set, equal objects must produce the same hash code. Unequal objects can collide. Calling equals on every field while hashing only an immutable ID is legal but can concentrate collisions. Hashing an extra field ignored by equals can break lookup.\nConsider a record Product(String sku, int price). Two prices produce distinct records even if the business regards the SKU as the identity. Use the SKU as the map key and replace the value on a price change. If a key's equality fields change after insertion, lookup can search a different bucket while iteration still shows the old entry.\n"
      },
      {
        "ids": [
          "maps",
          "hashmap-internals"
        ],
        "heading": "What happens inside a HashMap",
        "body": "A map associates each key with at most one value. In OpenJDK 21 a HashMap spreads the key hash by mixing high bits into low bits. With a power-of-two table length, masking with length minus one chooses a bucket. For a table of 16, spread hashes 3 and 19 both select bucket 3. The map compares stored hashes and then key identity or equality. A matching key replaces the value and a distinct key joins the bucket.\nThe default load factor is 0.75. With capacity 16 and the usual threshold, adding a thirteenth distinct key can trigger growth to 32. During doubling, the newly visible bit separates entries into the old index and the old index plus 16. Hash 19 now belongs in bucket 19. The resize is linear work even though typical lookups are expected constant time with well-distributed hashes.\nLong collision chains can become tree bins once the table is sufficiently large. In OpenJDK 21 treeification normally becomes a candidate when adding to a bin already holding eight entries and capacity is at least 64. Smaller tables favor resizing. These thresholds describe an implementation, and callers should never rely on them or on iteration order.\n```java\nMap<String, Integer> stock = new HashMap<>();\nstock.merge(\"A1\", 3, Integer::sum);\nstock.merge(\"A1\", -1, Integer::sum);\nint left = stock.getOrDefault(\"A1\", 0);\n```\nget returning null can mean absent or explicitly mapped to null. containsKey distinguishes them. Iteration cost depends on capacity as well as size, so extreme over-allocation hurts full scans. HashMap is unsynchronized. A fail-fast iterator offers a useful bug signal without establishing correctness between threads.\n"
      },
      {
        "ids": [
          "comparators"
        ],
        "heading": "Ordering is another identity policy",
        "body": "Comparable provides a natural ordering. Comparator defines an external ordering for a particular view. Use comparingInt instead of subtracting two integers, which can overflow. Add a stable tie-breaker for pagination or sorted sets.\n```java\nrecord Product(String sku, int price) {}\nComparator<Product> byPrice = Comparator.comparingInt(Product::price)\n    .thenComparing(Product::sku);\n```\nA TreeSet treats a comparison result of zero as equivalence. Ordering by price alone would collapse distinct products with the same price. A sorted List keeps both. TreeMap offers logarithmic key operations and range queries. LinkedHashMap keeps a predictable encounter order with extra links.\n"
      }
    ]
  }
]
