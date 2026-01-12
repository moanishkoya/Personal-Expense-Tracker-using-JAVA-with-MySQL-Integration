package com.expensetracker.controller;

import com.expensetracker.entity.Transaction;
import com.expensetracker.entity.User;
import com.expensetracker.repository.TransactionRepository;
import com.expensetracker.repository.UserRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin("*") // Allow frontend to access this
public class TransactionController {

    private final TransactionRepository transactionRepo;
    private final UserRepository userRepo;

    public TransactionController(TransactionRepository transactionRepo, UserRepository userRepo) {
        this.transactionRepo = transactionRepo;
        this.userRepo = userRepo;
    }

    @GetMapping
    public List<Transaction> getAll() {
        // This returns ALL transactions with their User object
        return transactionRepo.findAll();
    }

    @PostMapping
    public Transaction add(@RequestBody Transaction t) {
        System.out.println("Received Transaction: " + t.getDescription());
        
        // 1. Validate User ID exists in request
        if (t.getUser() == null || t.getUser().getId() == null) {
            throw new RuntimeException("Error: User ID is missing in the request!");
        }

        // 2. Fetch User from DB
        User user = userRepo.findById(t.getUser().getId())
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + t.getUser().getId()));

        System.out.println("Assigning to User: " + user.getUsername());
        
        // 3. Set the User to the Transaction
        t.setUser(user);

        // 4. Save to DB
        return transactionRepo.save(t);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        transactionRepo.deleteById(id);
    }
}