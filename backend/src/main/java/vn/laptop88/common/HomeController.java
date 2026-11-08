package vn.laptop88.common;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class HomeController {

    @GetMapping("/")
    public ResponseEntity<Map<String, Object>> index() {
        return ResponseEntity.ok(Map.of(
                "app", "Laptop88 Backend API",
                "status", "RUNNING",
                "frontendUrl", "http://localhost:3000",
                "apiEndpoints", Map.of(
                        "products", "/api/products",
                        "categories", "/api/categories",
                        "brands", "/api/brands"
                )
        ));
    }
}
