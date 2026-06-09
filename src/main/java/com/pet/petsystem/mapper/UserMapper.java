package com.pet.petsystem.mapper;

import com.pet.petsystem.entity.User;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface UserMapper {

    @Select("SELECT * FROM user WHERE username = #{username} AND password = #{password}")
    User login(@Param("username") String username, @Param("password") String password);

    @Insert("INSERT INTO user(username, password, role, phone, address) VALUES(#{username}, #{password}, #{role}, #{phone}, #{address})")
    int insert(User user);

    @Select("SELECT * FROM user WHERE username = #{username}")
    User findByUsername(@Param("username") String username);

    @Update("UPDATE user SET signature = #{signature} WHERE username = #{username}")
    int updateSignature(@Param("username") String username, @Param("signature") String signature);
}