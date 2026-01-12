
package com.expensetracker.controller;
import com.expensetracker.entity.User;
import com.expensetracker.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin("*")
public class AuthController {

 private final UserRepository repo;
 private final BCryptPasswordEncoder encoder;

 public AuthController(UserRepository r, BCryptPasswordEncoder e){
  repo=r; encoder=e;
 }

 @PostMapping("/signup")
 public User signup(@RequestBody User u){
  u.setPassword(encoder.encode(u.getPassword()));
  return repo.save(u);
 }

 @PostMapping("/login")
 public User login(@RequestBody User u){
  User user=repo.findByUsername(u.getUsername());
  if(user!=null && encoder.matches(u.getPassword(),user.getPassword())) return user;
  throw new RuntimeException("Invalid credentials");
 }
}
