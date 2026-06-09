package com.pet.petsystem.controller;

import com.pet.petsystem.entity.Apply;
import com.pet.petsystem.entity.Pet;
import com.pet.petsystem.mapper.ApplyMapper;
import com.pet.petsystem.mapper.PetLogMapper;
import com.pet.petsystem.mapper.PetMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@CrossOrigin
@RestController
@RequestMapping("/apply")
public class ApplyController {

    @Autowired
    private ApplyMapper applyMapper;

    @Autowired
    private PetMapper petMapper;

    @Autowired
    private PetLogMapper petLogMapper;

    /**
     * 1. 提交领养申请
     * 包含安全拦截：防止申请已领养的宠物
     */
    @PostMapping("/submit")
    public String submitApply(@RequestBody Apply apply) {
        // 先查询宠物当前状态
        Pet pet = petMapper.getById(apply.getPetId());
        if (pet != null && pet.getStatus() == 2) {
            return "申请失败：该宠物已被领养，无法再次申请。";
        }
        int result = applyMapper.insert(apply);
        if (result > 0) {
            petLogMapper.insertLog(apply.getPetId(),
                "领养人【" + apply.getApplicant() + "】提交了领养申请", apply.getApplicant());
            return "申请已提交";
        }
        return "申请失败";
    }

    /**
     * 2. 获取申请列表
     * 支持管理员看全部，用户看自己 (通过参数 applicant 区分)
     */
    @GetMapping("/list")
    public List<Apply> getList(@RequestParam(required = false) String applicant) {
        if (applicant != null && !applicant.isEmpty()) {
            return applyMapper.findByApplicant(applicant);
        }
        return applyMapper.findAll();
    }

    /**
     * 3. 管理员审核操作
     * 核心逻辑：审核通过时自动将宠物状态改为“已领养(2)”
     */
    @Transactional
    @PostMapping("/audit")
    public String audit(@RequestBody Apply apply) {
        // 1. 更新申请记录状态
        int result = applyMapper.updateStatus(apply.getId(), apply.getStatus());

        if (result > 0) {
            Apply currentApply = applyMapper.findById(apply.getId());
            if (currentApply != null) {
                if ("已通过".equals(apply.getStatus())) {
                    petMapper.updateStatus(currentApply.getPetId(), 2);
                    petLogMapper.insertLog(currentApply.getPetId(),
                        "领养申请已通过，领养人：【" + currentApply.getApplicant() + "】，宠物正式进入新家庭",
                        currentApply.getApplicant());
                } else if ("已驳回".equals(apply.getStatus())) {
                    petLogMapper.insertLog(currentApply.getPetId(),
                        "领养人【" + currentApply.getApplicant() + "】的申请已被驳回",
                        "管理员");
                }
            }
        }
        return result > 0 ? "审批完成" : "操作异常";
    }
}