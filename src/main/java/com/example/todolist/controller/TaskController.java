package com.example.todolist.controller;

import com.example.todolist.JWT.JwtUtil;
import com.example.todolist.entity.Task;
import com.example.todolist.entity.user;
import com.example.todolist.repository.UserRepository;
import com.example.todolist.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin
public class TaskController {

    @Autowired
    private TaskService service;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    private Long getUserIdFromToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing or invalid token");
        }
        String token = authHeader.substring(7);
        String username = jwtUtil.extractUsername(token);
        user u = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
        return u.getId();
    }

    @GetMapping
    public List<Task> getAll(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        return service.getAll(getUserIdFromToken(authHeader));
    }

    @PostMapping
    public Task create(@RequestHeader(value = "Authorization", required = false) String authHeader, @RequestBody Task task) {
        return service.create(task, getUserIdFromToken(authHeader));
    }

    @PutMapping("/{id}")
    public Task update(@RequestHeader(value = "Authorization", required = false) String authHeader, @PathVariable Long id, @RequestBody Task task) {
        return service.update(id, task, getUserIdFromToken(authHeader));
    }

    @DeleteMapping("/{id}")
    public void delete(@RequestHeader(value = "Authorization", required = false) String authHeader, @PathVariable Long id) {
        service.delete(id, getUserIdFromToken(authHeader));
    }
}