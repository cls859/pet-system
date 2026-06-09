package com.pet.petsystem.mapper;

import org.apache.ibatis.annotations.*;
import java.util.List;
import java.util.Map;

@Mapper
public interface PetLogMapper {

    // 插入轨迹日志
    @Insert("INSERT INTO pet_log(pet_id, action, operator, create_time) " +
            "VALUES(#{petId}, #{action}, #{operator}, NOW())")
    int insertLog(@Param("petId") Long petId, @Param("action") String action, @Param("operator") String operator);

    // 查询某个宠物的所有轨迹（按时间倒序）
    @Select("SELECT action, operator, DATE_FORMAT(create_time, '%Y-%m-%d %H:%i') as createTime " +
            "FROM pet_log WHERE pet_id = #{petId} ORDER BY create_time DESC")
    List<Map<String, Object>> getLogs(Long petId);
}