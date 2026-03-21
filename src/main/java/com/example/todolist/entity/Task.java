package com.example.todolist.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private boolean completed;
    private String category;
    private String deadline;
    private String description;
    private boolean pinned;
    private Long userId;
}