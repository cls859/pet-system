package com.pet.petsystem.entity;

public class User {
    private Long id;
    private String username;
    private String password;
    private Integer role; // 0:管理员, 1:普通用户
    private String phone;
    private String address;
    private String signature;

    // --- Getter 和 Setter (必须有，否则报错) ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public Integer getRole() { return role; }
    public void setRole(Integer role) { this.role = role; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getSignature() { return signature; }
    public void setSignature(String signature) { this.signature = signature; }
}