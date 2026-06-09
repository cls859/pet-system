package com.pet.petsystem.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration // 告诉 Spring Boot 这是一个配置类
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 关键：让浏览器访问 /images/** 时，映射到你本地的 C:/pet-photos/
        registry.addResourceHandler("/images/**")
                .addResourceLocations("file:C:/pet-photos/");
    }
}