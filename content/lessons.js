export const lessons={
 'your-first-java-program':{
 minutes:3,
 body:`A Java program starts as a text file. Write one that prints a message, then change the source without recompiling. Predict which version will run.

## From source to a running class

Install a JDK. In a terminal, check that both **java -version** and **javac -version** work. Use the same JDK for both. Save the following as **Hello.java** in an empty folder.

\`\`\`java
public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello, Atlas!");
    }
}
\`\`\`

In that folder run **javac Hello.java**. A successful compile normally prints nothing. Look for the new Hello.class file. Now run **java Hello**. The launcher expects a class name here, so leave off the file extension. The output should be Hello, Atlas!

## Why does main look like that?

The launcher needs an entry point. In this conventional form, \`public\` makes the method accessible and \`static\` means it can run without constructing a Hello object. \`void\` tells us the method returns no value. The array named args holds the command-line arguments.

Replace just the print line with this conditional.

\`\`\`java
if (args.length > 0) {
    System.out.println("Hello, " + args[0]);
} else {
    System.out.println("Hello, visitor");
}
\`\`\`

Run **java Hello Ada** without compiling again. You still see the old greeting because this command loads the compiled class. Compile again and repeat. You should see Hello, Ada. Try leaving off Ada to exercise the other branch.

## Read a failure

Remove the semicolon after a print statement and recompile. Read the first diagnostic, including the caret pointing to the location where parsing failed. A failed compilation can leave an older class file behind. Fix the source and check that compilation succeeds before trusting the next run.`,
 diagram:['Hello.java','javac','Hello.class','JVM','Console'],
 steps:['Source says Hello, Atlas! · No class file yet','Compile · Bytecode contains Hello, Atlas!','Edit source to Hello, Ada · Bytecode still contains Hello, Atlas!','Launch Hello · Output is Hello, Atlas!','Compile and launch again · Output is Hello, Ada'],
 quiz:{question:'Which command compiles the source explicitly?',options:['java Hello','javac Hello.java','java Hello.class'],answer:1,why:'The compiler javac produces the class file.'},
 interview:['Why can one class file run on different operating systems?','Bytecode targets the JVM instruction set. A compatible JVM on each platform loads it. Native dependencies or a newer class-file version can still limit portability.'],
 project:['Make a greeter that accepts a first and last name. Handle missing input.','Check args.length before indexing. For two or more arguments join args[0] and args[1] with a space. For one use args[0]. Test zero arguments, one name and two names separately.']
 },
 'variables-and-types':{
 minutes:2,body:`Imagine splitting 17 tasks between 5 workers. You need both the number each worker gets and how many tasks remain.

\`\`\`java
int tasks = 17;
int workers = 5;
int each = tasks / workers;
int remaining = tasks % workers;
double mean = tasks / workers;
\`\`\`

**Predict mean before running it.** Both operands of the division are integers, so Java computes 3 and then widens that result to 3.0. Assigning the result to a double cannot recover a lost fraction.

## Change the operation

\`\`\`java
double average = (double) tasks / workers;
\`\`\`

Casting one operand before division promotes the other to double too. The result is approximately 3.4. The remainder expression still gives 2, which tells you to assign one extra task to each of the first two workers.

## Values and references

An int variable holds a primitive value. A variable of array type holds a reference value. Assigning either copies the value, so two variables can refer to the same array.

\`\`\`java
int[] counts = {3, 3};
int[] view = counts;
view[0] = 4;
System.out.println(counts[0]); // 4
\`\`\`

Use \`counts.clone()\` for an independent copy of this one-dimensional primitive array. With nested arrays, a shallow clone still shares the inner arrays.

## Guard your assumptions

Integer division by zero throws ArithmeticException. Reject a nonpositive worker count before computing a split. For large totals choose long before multiplying. An int multiplication can overflow before its result reaches a long variable.`,
 diagram:['17 / 5','integer 3','widen to 3.0'],
 quiz:{question:'Which expression preserves the fraction?',options:['(double) (17 / 5)','17 / 5.0'],answer:1,why:'A floating-point operand changes the division itself.'},
 interview:['Does final make an array immutable?','A final reference cannot be reassigned after initialization. Code with access to the array can still update its elements.'],
 project:['Split 17 tasks across 5 workers so no two loads differ by more than one.','Give everyone 3 tasks and add 1 to the first 2 loads. Check that [4, 4, 3, 3, 3] sums to 17. Also test fewer tasks than workers.']
 },
 'classes-and-objects':{
 minutes:2,body:`A class defines the state and operations of a kind of object. A seat reservation gives us a useful rule to protect. A seat can only be booked once.

\`\`\`java
final class Seat {
    private boolean booked;

    public boolean reserve() {
        if (booked) return false;
        booked = true;
        return true;
    }
}
\`\`\`

## Separate identity from state

Create two seats in main. Each new expression allocates a different object with its own booked flag. Instance boolean fields start as false. Local variables must be assigned before use.

\`\`\`java
Seat a = new Seat();
Seat b = new Seat();
Seat alias = a;
System.out.println(a.reserve());     // true
System.out.println(alias.reserve()); // false
System.out.println(b.reserve());     // true
\`\`\`

## Put the rule where the data lives

The private flag keeps callers from resetting a booking directly. The method checks the rule and reports success through its return value. A setter would force every caller to remember when a transition is legal.

## Where the guarantee ends

The example assumes sequential calls. Two threads can both see false before either sets the field. A shared in-memory seat needs coordination. A service running on several machines needs a shared authority such as a database constraint on the show and seat number.`,
 diagram:['Available','reserve() returns true','Booked','reserve() returns false'],
 quiz:{question:'What happens if booked becomes static?',options:['All Seat instances share one flag','Each seat gets a copy'],answer:0,why:'A static field belongs to the loaded class.'},
 interview:['What does reference equality test?','For object references, == checks whether both refer to the same object or both are null. A class can implement equals to compare logical values.'],
 project:['Add cancellation that returns false when already free.','Check !booked first. Otherwise set booked to false and return true. Test reserve, cancel, cancel, reserve. Expect true, true, false, true.']
 },
 'race-conditions':{
 minutes:2,body:`Two requests increment the same counter. Both return successfully, but the count increases by one. Reproduce the failure by interleaving the individual operations.

\`\`\`java
class Counter {
    private int value;
    void increment() { value++; }
}
\`\`\`

## A lost update

An increment reads the field, computes the next value and writes it back. If both workers read 7, both compute 8. The second write replaces 8 with 8. The program depends on timing even though neither thread threw an exception.

## Protect the whole change

\`\`\`java
class Counter {
    private int value;
    synchronized void increment() { value++; }
    synchronized int get() { return value; }
}
\`\`\`

Both instance methods acquire the monitor of the same Counter object. One thread exits the critical section before another can enter. Releasing the monitor also makes prior writes visible to the next thread acquiring it.

## Choosing the boundary

A volatile field provides visibility but cannot combine the read and write into one atomic increment. AtomicInteger.incrementAndGet works well for an independent counter. A rule spanning multiple values may require a common lock. Each process has its own heap, so this lock cannot coordinate separate JVMs.`,
 diagram:['Acquire monitor','Read','Increment','Write','Release'],
 steps:['Shared = 7 · A idle · B idle','A reads 7 · Shared = 7','B reads 7 · Shared = 7','A writes 8 · Shared = 8','B writes 8 · Expected 9, observed 8'],
 quiz:{question:'Which change protects the whole increment?',options:['Make value volatile','Synchronize on the same instance'],answer:1,why:'All writers must coordinate across the entire read-modify-write.'},
 interview:['Would synchronizing on a new object per call help?','No. Different monitors allow both threads to enter. All accesses that need mutual exclusion must use the same lock.'],
 project:['Test two threads each making 10,000 increments.','Start both before joining either. Join both and assert the final count is 20,000. Repeat with the unsafe version. A passing run alone cannot establish thread safety.']
 },
 'spring-mvc':{
 minutes:3,body:`Build a read endpoint for a small book catalog. In a Spring Boot project with Spring Web, place the controller under the application package. Import the Spring Web annotations and ResponseEntity.

\`\`\`java
@RestController
@RequestMapping("/books")
class BookController {
    private final Catalog catalog;

    BookController(Catalog catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/{id}")
    ResponseEntity<Book> find(@PathVariable("id") long id) {
        return catalog.find(id)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
\`\`\`

## Follow a request

For GET /books/42 the dispatcher finds a handler by method and path. Argument resolution converts the path segment into a long. If the client sends abc, conversion normally fails with 400 before the method executes.

## Keep the HTTP boundary small

The snippet assumes a Catalog bean whose find method returns Optional<Book>. Book can be a response record with id and title. Spring injects the bean through the constructor. The catalog can use a repository without making the controller depend on SQL.

When a book exists, the response includes status 200 and the book. With a JSON converter and compatible request headers, Spring serializes the record as JSON. An empty Optional becomes 404. A database outage should surface as a server failure rather than masquerading as a missing book.

## Verify the contract

Use MockMvc with a stubbed catalog. Assert that a known id returns 200 and the expected title. Test an unknown numeric id and a malformed id separately. Verify the malformed request never calls the catalog.`,
 diagram:['GET /books/42','DispatcherServlet','Controller','Catalog','HTTP response'],
 quiz:{question:'The id is valid but no book exists. Which status fits?',options:['400','404','500'],answer:1,why:'The request is well formed and the resource is missing.'},
 interview:['Why return a DTO instead of a persistence entity?','A response DTO makes the public fields explicit and keeps internal fields and lazy relationships out of the serialization contract.'],
 project:['Implement the catalog in memory and verify all three outcomes.','Use a Spring service with a map keyed by Long. Wrap map.get(id) in Optional.ofNullable. Seed 42L and test /books/42, /books/43 and /books/abc.']
 },
 'transactions':{
 minutes:2,body:`Moving credits between accounts requires two changes that must succeed together. A transaction groups statements into a unit that can be committed or rolled back.

\`\`\`sql
BEGIN;
UPDATE accounts SET balance = balance - 20
WHERE id = 1 AND balance >= 20;
UPDATE accounts SET balance = balance + 20
WHERE id = 2;
COMMIT;
\`\`\`

## Spot the bug before running

This sketch is incomplete. SQL can successfully update zero rows. When the source has only 10 credits, the first statement changes nothing. The second can still create 20 credits. Atomic execution alone cannot enforce a rule the program never checked.

## Use the affected row count

Require a positive amount and distinct account IDs. On the same connection, start a transaction and execute the conditional debit. If the affected row count differs from one, roll back immediately. Require exactly one credited row too. Only then commit. Roll back on exceptions and use a unique key for each account.

## Test a failure

Start with balances 50 and 10. Simulate a failure after the debit. After rollback, read from another connection and check that the balances remain 50 and 10. On success expect 30 and 30.

Concurrent transfers can contend for rows. Acquire locks in a consistent order when locking multiple accounts. Retrying an ambiguous commit needs an idempotency strategy so the transfer cannot be applied twice.`,
 diagram:['Begin','Debit and check','Credit and check','Commit'],
 quiz:{question:'The recipient update affects zero rows. What now?',options:['Commit','Roll back'],answer:1,why:'Both account changes must be present for a valid transfer.'},
 interview:['How do atomicity and isolation differ?','Atomicity groups changes into an all-or-nothing outcome. Isolation controls how concurrent transactions can observe and interfere with one another.'],
 project:['Write a failure test for a missing recipient.','Seed a source with 50 credits and omit the recipient. Attempt a transfer of 20, expect failure and read the source balance in a fresh transaction. It should still be 50.']
 }
}
