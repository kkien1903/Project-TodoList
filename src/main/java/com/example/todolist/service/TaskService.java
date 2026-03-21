package com.example.todolist.service;

import com.example.todolist.entity.Task;
import com.example.todolist.repository.TaskRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@Service
public class TaskService {

    @Autowired
    private TaskRepository repo;

    public List<Task> getAll(Long userId) {
        return repo.findByUserId(userId);
    }

    public Task create(Task task, Long userId) {
        task.setUserId(userId);
        return repo.save(task);
    }

    public Task update(Long id, Task newTask, Long userId) {
        Task task = repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found with ID: " + id));
        if (task.getUserId() != null && !task.getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }
        task.setTitle(newTask.getTitle());
        task.setCompleted(newTask.isCompleted());
        task.setCategory(newTask.getCategory());
        task.setDeadline(newTask.getDeadline());
        task.setDescription(newTask.getDescription());
        task.setPinned(newTask.isPinned());
        return repo.save(task);
    }

    public void delete(Long id, Long userId) {
        Task task = repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found with ID: " + id));
        if (task.getUserId() != null && !task.getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }
        repo.deleteById(id);
    }
}