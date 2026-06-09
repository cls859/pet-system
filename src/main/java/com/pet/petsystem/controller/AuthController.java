package com.pet.petsystem.controller;

import com.pet.petsystem.entity.User;
import com.pet.petsystem.mapper.UserMapper;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@CrossOrigin
@RestController
@RequestMapping("/auth")
public class AuthController {

    private static final String SECRET_KEY = "MySecretKey123";

    @Autowired
    private UserMapper userMapper;

    private String getUsernameFromToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return null;
        }
        String token = authHeader.substring(7);
        Claims claims = Jwts.parser()
                .setSigningKey(SECRET_KEY)
                .parseClaimsJws(token)
                .getBody();
        return claims.getSubject();
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody User loginUser) {
        Map<String, Object> result = new HashMap<>();

        User user = userMapper.login(loginUser.getUsername(), loginUser.getPassword());

        if (user != null) {
            String token = Jwts.builder()
                    .setSubject(user.getUsername())
                    .claim("role", user.getRole())
                    .setIssuedAt(new Date())
                    .setExpiration(new Date(System.currentTimeMillis() + 86400000))
                    .signWith(SignatureAlgorithm.HS256, SECRET_KEY)
                    .compact();

            result.put("code", 200);
            result.put("token", token);
            result.put("role", user.getRole());
            result.put("username", user.getUsername());
            result.put("phone", user.getPhone());
            result.put("address", user.getAddress());
            result.put("signature", user.getSignature());
        } else {
            result.put("code", 401);
            result.put("msg", "用户名或密码错误，请检查数据库 user 表！");
        }
        return result;
    }

    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody User user) {
        Map<String, Object> res = new HashMap<>();
        user.setRole(1);
        int result = userMapper.insert(user);
        if (result > 0) {
            res.put("code", 200);
            res.put("msg", "注册成功");
        } else {
            res.put("code", 500);
            res.put("msg", "用户名已存在");
        }
        return res;
    }

    @GetMapping("/profile")
    public Map<String, Object> profile(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Map<String, Object> result = new HashMap<>();

        String username = getUsernameFromToken(authHeader);
        if (username == null) {
            result.put("code", 401);
            result.put("msg", "请先登录");
            return result;
        }

        User user = userMapper.findByUsername(username);
        if (user == null) {
            result.put("code", 404);
            result.put("msg", "用户不存在");
            return result;
        }

        result.put("code", 200);
        result.put("id", user.getId());
        result.put("username", user.getUsername());
        result.put("role", user.getRole());
        result.put("phone", user.getPhone());
        result.put("address", user.getAddress());
        result.put("signature", user.getSignature());
        return result;
    }

    @PutMapping("/signature")
    public Map<String, Object> updateSignature(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody Map<String, String> body) {
        Map<String, Object> result = new HashMap<>();

        String username = getUsernameFromToken(authHeader);
        if (username == null) {
            result.put("code", 401);
            result.put("msg", "请先登录");
            return result;
        }

        String signature = body.get("signature");
        if (signature == null) {
            result.put("code", 400);
            result.put("msg", "签名内容不能为空");
            return result;
        }

        int rows = userMapper.updateSignature(username, signature);
        if (rows > 0) {
            result.put("code", 200);
            result.put("msg", "签名修改成功");
            result.put("signature", signature);
        } else {
            result.put("code", 500);
            result.put("msg", "签名修改失败");
        }
        return result;
    }
}