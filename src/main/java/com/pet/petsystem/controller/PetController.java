package com.pet.petsystem.controller;

import com.pet.petsystem.entity.Pet;
import com.pet.petsystem.mapper.PetLogMapper;
import com.pet.petsystem.mapper.PetMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@CrossOrigin
@RestController
@RequestMapping("/pets")
public class PetController {

    @Autowired
    private PetMapper petMapper;

    @Autowired
    private PetLogMapper petLogMapper;

    /**
     * 1. 综合查询
     */
    @GetMapping
    public List<Pet> getPets(@RequestParam(required = false) String name,
                             @RequestParam(required = false) String species,
                             @RequestParam(required = false) Integer status) {
        return petMapper.findPets(name, species, status);
    }

    /**
     * 2. 新增宠物（已合并生命轨迹日志）
     */
    @PostMapping("/add")
    public String addPet(@RequestBody Pet pet) {
        int result = petMapper.insert(pet);
        if (result > 0) {
            if (pet.getStatus() != null && pet.getStatus() == 1) {
                petLogMapper.insertLog(pet.getId(), "发布领养信息，进入领养大厅等待新家", pet.getOperator());
            } else {
                petLogMapper.insertLog(pet.getId(), "录入系统，开启救助与寄养旅程", pet.getOperator());
            }
        }
        return result > 0 ? "添加成功！" : "添加失败！";
    }

    /**
     * 3. 修改宠物
     */
    @PostMapping("/update")
    public String updatePet(@RequestBody Pet pet) {
        if (pet.getId() == null) return "修改失败：ID 不能为空";
        int result = petMapper.update(pet);
        return result > 0 ? "修改成功！" : "修改失败";
    }

    /**
     * 4. 删除宠物
     */
    @DeleteMapping("/delete/{id}")
    public String deletePet(@PathVariable Long id) {
        int result = petMapper.deleteById(id);
        return result > 0 ? "删除成功！" : "删除失败";
    }

    /**
     * 5. 寄养转领养（已合并生命轨迹日志）
     */
    @PostMapping("/convertToAdoption/{id}")
    public String convertToAdoption(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String operator = body.get("operator");
        int result = petMapper.updateStatus(id, 1);
        if (result > 0) {
            // 自动记录流转轨迹
            petLogMapper.insertLog(id, "完成健康评估，正式进入领养大厅等待新家", operator);
        }
        return result > 0 ? "转化成功！" : "转化失败";
    }

    /**
     * 6. 统计接口
     */
    @GetMapping("/stats/species")
    public List<Map<String, Object>> getSpeciesStats() {
        return petMapper.countBySpecies();
    }

    @GetMapping("/stats/status")
    public List<Map<String, Object>> getStatusStats() {
        return petMapper.countByStatus();
    }

    /**
     * 7. 获取生命轨迹
     */
    @GetMapping("/logs/{petId}")
    public List<Map<String, Object>> getLogs(@PathVariable Long petId) {
        return petLogMapper.getLogs(petId);
    }

    /**
     * 8. 文件上传
     */
    @PostMapping("/upload")
    public String upload(@RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) return "";
        String folder = "C:/pet-photos/";
        File dir = new File(folder);
        if (!dir.exists()) dir.mkdirs();
        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        File dest = new File(dir, fileName);
        file.transferTo(dest);
        return "/images/" + fileName;
    }
}