package com.pet.petsystem.entity;

import lombok.Data;

@Data
public class PetLog {
    private Long id;
    private Long petId;
    private String action;   // 操作动作：如“入站寄养”、“接种疫苗”
    private String operator; // 操作人
    private String createTime; // 对应前端 timestamps [cite: 149, 175]
}