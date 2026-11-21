package vn.laptop88;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class Laptop88Application {
    public static void main(String[] args) {
        SpringApplication.run(Laptop88Application.class, args);
    }
}
