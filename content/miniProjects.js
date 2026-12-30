export const miniProjects={
  "your-first-java-program": [
    "Make a greeter that accepts a first and last name. Handle missing input.",
    "Check args.length before indexing. For two or more arguments join args[0] and args[1] with a space. For one use args[0]. Test zero arguments, one name and two names separately."
  ],
  "variables-and-types": [
    "Split 17 tasks across 5 workers so no two loads differ by more than one.",
    "Give everyone 3 tasks and add 1 to the first 2 loads. Check that [4, 4, 3, 3, 3] sums to 17. Also test fewer tasks than workers."
  ],
  "classes-and-objects": [
    "A Seat stores a private booked flag and reserve() returns false when occupied. Add cancel() that returns false when already free.",
    "Check !booked first. Otherwise set booked to false and return true. Test reserve, cancel, cancel, reserve. Expect true, true, false, true."
  ],
  "race-conditions": [
    "Implement a shared counter with a synchronized increment. Test two threads each making 10,000 increments.",
    "Start both before joining either. Join both and assert the final count is 20,000. Repeat with the unsafe version. A passing run alone cannot establish thread safety."
  ],
  "spring-mvc": [
    "Implement GET /books/{id} in memory. Return 200 for book 42, 404 for a missing number and 400 for a malformed ID.",
    "Use a Spring service with a map keyed by Long. Wrap map.get(id) in Optional.ofNullable. Seed 42L and test /books/42, /books/43 and /books/abc."
  ],
  "transactions": [
    "Write a failure test for a missing recipient.",
    "Seed a source with 50 credits and omit the recipient. Attempt a transfer of 20, expect failure and read the source balance in a fresh transaction. It should still be 50."
  ]
}
