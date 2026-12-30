package dev.atlas;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import java.util.concurrent.*;
import java.util.stream.IntStream;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class CatalogTest {
    @Autowired MockMvc client;
    @Autowired Catalog catalog;

    @Test void contract() throws Exception {
        for (int i=0; i<2; i++)
            client.perform(post("/books").header("Idempotency-Key","same")
                .contentType("application/json").content("{\"title\":\"Atlas\"}"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.id").value(1));
        assertEquals(1,catalog.events().size());
        client.perform(post("/books").header("Idempotency-Key","same")
            .contentType("application/json").content("{\"title\":\"New\"}"))
            .andExpect(status().isConflict());
        client.perform(get("/books/1")).andExpect(jsonPath("$.title").value("Atlas"));
        client.perform(get("/books?after=1")).andExpect(content().json("[]"));
        client.perform(get("/books?limit=51")).andExpect(status().isBadRequest());
        client.perform(get("/books/999")).andExpect(status().isNotFound());
    }

    @Test void concurrentRetry() throws Exception {
        Catalog fresh = new Catalog();
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            var results = IntStream.range(0,100).mapToObj(i ->
                pool.submit(() -> fresh.create("key","Java"))).toList();
            for (var result : results) assertEquals(1L,result.get().id());
        }
        assertEquals(1,fresh.events().size());
    }
}
