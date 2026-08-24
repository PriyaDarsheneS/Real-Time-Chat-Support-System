package com.examly.springapp.dto;
import java.util.stream.Collectors;
import com.examly.springapp.model.User;

public final class UserMapper {

    private UserMapper() {}

    public static UserResponseDto toResponseDto(User entity) {
        if (entity == null) {
            return null;
        }

        UserResponseDto dto = new UserResponseDto();
        dto.setUserId(entity.getUserId());
        dto.setUsername(entity.getUsername());
        dto.setEmail(entity.getEmail());
        dto.setRole(entity.getRole());
        dto.setPhone(entity.getPhone());
        dto.setDepartment(entity.getDepartment());
        dto.setCreatedDate(entity.getCreatedDate());
        dto.setLastLogin(entity.getLastLogin());
        dto.setIsActive(entity.getIsActive());
        dto.setStatus(entity.getStatus());
        try {
            if (entity.getChatSessions() != null) {
                dto.setChatSessions(
                    entity.getChatSessions()
                          .stream()
                          .map(ChatSessionMapper::toResponseDto)
                          .collect(Collectors.toList())
                );
            } else {
                dto.setChatSessions(new java.util.ArrayList<>());
            }
        } catch (Exception e) {
            dto.setChatSessions(new java.util.ArrayList<>());
        }
        return dto;
    }

    public static User toEntity(UserRequestDto dto) {
        if (dto == null) {
            return null;
        }

        User entity = new User();
        entity.setUsername(dto.getUsername());
        entity.setEmail(dto.getEmail());
        entity.setPasswordHash(dto.getPasswordHash());
        entity.setRole(dto.getRole());
        entity.setPhone(dto.getPhone());
        entity.setDepartment(dto.getDepartment());
        entity.setIsActive(dto.getIsActive());
        entity.setStatus(dto.getStatus());
        return entity;
    }

    public static User updateEntity(UserRequestDto dto, User entity) {
        if (dto == null) {
            return entity;
        }

        if (dto.getUsername() != null) {
            entity.setUsername(dto.getUsername());
        }
        if (dto.getEmail() != null) {
            entity.setEmail(dto.getEmail());
        }
        if (dto.getPasswordHash() != null) {
            entity.setPasswordHash(dto.getPasswordHash());
        }
        if (dto.getRole() != null) {
            entity.setRole(dto.getRole());
        }
        if (dto.getPhone() != null) {
            entity.setPhone(dto.getPhone());
        }
        if (dto.getDepartment() != null) {
            entity.setDepartment(dto.getDepartment());
        }
        if (dto.getIsActive() != null) {
            entity.setIsActive(dto.getIsActive());
        }
        if (dto.getStatus() != null) {
            entity.setStatus(dto.getStatus());
        }
        return entity;
    }
}
