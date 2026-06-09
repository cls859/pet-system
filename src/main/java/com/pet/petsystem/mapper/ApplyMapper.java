package com.pet.petsystem.mapper;

import com.pet.petsystem.entity.Apply;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface ApplyMapper {

    // 1. 提交申请 (用户点击签署合同时调用)
    @Insert("INSERT INTO apply_record(pet_id, pet_name, applicant, status, signature) " +
            "VALUES(#{petId}, #{petName}, #{applicant}, '待审核', #{signature})")
    int insert(Apply apply);

    // 2. 获取所有申请列表 (管理员审核中心展示)
    @Select("SELECT * FROM apply_record ORDER BY apply_time DESC")
    List<Apply> findAll();

    // 3. 更新审核状态 (通过或驳回)
    @Update("UPDATE apply_record SET status = #{status} WHERE id = #{id}")
    int updateStatus(@Param("id") Long id, @Param("status") String status);
    // 根据ID查询单个申请详情
    @Select("SELECT * FROM apply_record WHERE id = #{id}")
    Apply findById(Long id);

    // 用户查看自己的申请记录
    @Select("SELECT * FROM apply_record WHERE applicant = #{applicant} ORDER BY apply_time DESC")
    List<Apply> findByApplicant(String applicant);
}