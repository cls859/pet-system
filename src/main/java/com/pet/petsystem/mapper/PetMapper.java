package com.pet.petsystem.mapper;

import com.pet.petsystem.entity.Pet;
import org.apache.ibatis.annotations.*;
import java.util.List;
import java.util.Map;

@Mapper
public interface PetMapper {

    /**
     * 1. 动态条件查询 (用于搜索和 Tab 切换)
     * 修正：改为 id ASC 排序，新增的在最后，序号最大
     */
    @Select("<script>" +
            "SELECT * FROM pet WHERE 1=1 " +
            "<if test='name != null and name != \"\"'> AND name LIKE CONCAT('%', #{name}, '%') </if> " +
            "<if test='species != null and species != \"\"'> AND species = #{species} </if> " +
            // 如果是领养大厅(status=1)，则查询 1(待领养) 和 2(已领养)
            "<if test='status == 1'> AND (status = 1 OR status = 2) </if> " +
            "<if test='status == 0'> AND status = 0 </if> " +
            "ORDER BY status ASC, id ASC" + // 🟢 优先排待领养，同状态按 ID 从小到大排
            "</script>")
    List<Pet> findPets(@Param("name") String name,
                       @Param("species") String species,
                       @Param("status") Integer status);

    /**
     * 2. 根据 ID 查询单个宠物 (用于逻辑校验)
     */
    @Select("SELECT * FROM pet WHERE id = #{id}")
    Pet getById(Long id);

    /**
     * 3. 状态更新 (用于审核联动)
     */
    @Update("UPDATE pet SET status = #{status} WHERE id = #{id}")
    int updateStatus(@Param("id") Long id, @Param("status") Integer status);

    /**
     * 4. 查询所有 (也统一按升序排列)
     */
    @Select("SELECT * FROM pet ORDER BY id ASC")
    List<Pet> findAll();

    /**
     * 5. 🟢 新增 (加入疫苗和绝育字段)
     */
    @Options(useGeneratedKeys = true, keyProperty = "id")
    @Insert("INSERT INTO pet(name, species, breed, age, gender, image_url, status, is_vaccinated, is_sterilized) " +
            "VALUES(#{name}, #{species}, #{breed}, #{age}, #{gender}, #{imageUrl}, #{status}, #{isVaccinated}, #{isSterilized})")
    int insert(Pet pet);

    /**
     * 6. 🟢 修改 (加入疫苗和绝育字段)
     */
    @Update("UPDATE pet SET name=#{name}, species=#{species}, breed=#{breed}, age=#{age}, " +
            "gender=#{gender}, image_url=#{imageUrl}, status=#{status}, " +
            "is_vaccinated=#{isVaccinated}, is_sterilized=#{isSterilized} WHERE id=#{id}")
    int update(Pet pet);

    /**
     * 7. 删除
     */
    @Delete("DELETE FROM pet WHERE id = #{id}")
    int deleteById(Long id);
    // 在 PetMapper.java 中添加
    @Select("SELECT species AS name, COUNT(*) AS value FROM pet GROUP BY species")
    List<Map<String, Object>> countBySpecies();

    @Select("SELECT " +
            "CASE status WHEN 0 THEN '寄养中' WHEN 1 THEN '待领养' WHEN 2 THEN '已领养' END AS name, " +
            "COUNT(*) AS value FROM pet GROUP BY status")
    List<Map<String, Object>> countByStatus();
}