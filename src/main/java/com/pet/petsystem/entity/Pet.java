package com.pet.petsystem.entity;

import lombok.Data;

/**
 * 宠物实体类：对应数据库中的 pet 表
 */
@Data // 重点：这个注解由 Lombok 提供，能自动生成 get/set/toString 等方法
public class Pet {

    private Long id;        // 宠物ID
    private String name;    // 宠物昵称
    private String species; // 物种 (如: 猫, 狗)
    private String breed;   // 品种
    private Integer age;    // 年龄
    private Integer status; // 状态: 0-正常, 1-寄养中, 2-待领养, 3-已领养
    private String gender;
    private String imageUrl;
    private Integer isVaccinated; // 对应数据库 is_vaccinated
    private Integer isSterilized; // 对应数据库 is_sterilized
    private String operator;
}