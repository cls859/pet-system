package com.pet.petsystem.entity;

public class Apply {
    private Long id;            // 申请编号
    private Long petId;         // 申请的宠物ID
    private String petName;     // 宠物昵称
    private String applicant;   // 申请人用户名
    private String status;      // 状态：待审核/已通过/已驳回
    private String signature;   // 手写签名图片 (base64)
    private String applyTime;   // 申请时间

    // --- 标准 Getter 和 Setter 方法 ---
    // (IDEA 快捷键: Alt + Insert -> Getter and Setter -> 全选)

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getPetId() { return petId; }
    public void setPetId(Long petId) { this.petId = petId; }

    public String getPetName() { return petName; }
    public void setPetName(String petName) { this.petName = petName; }

    public String getApplicant() { return applicant; }
    public void setApplicant(String applicant) { this.applicant = applicant; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getSignature() { return signature; }
    public void setSignature(String signature) { this.signature = signature; }

    public String getApplyTime() { return applyTime; }
    public void setApplyTime(String applyTime) { this.applyTime = applyTime; }
}