package com.hieuvolaptrinh.Heatly_Store.Request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AdminUserRequest {

    @NotBlank(message = "Họ tên không được để trống")
    private String fullName;

    @NotBlank(message = "Số điện thoại không được để trống")
    @Pattern(regexp = "^[0-9]{9,11}$", message = "Số điện thoại không hợp lệ (9-11 chữ số)")
    private String phoneNumber;

    // Bắt buộc khi tạo mới; tùy chọn khi cập nhật (nếu để trống thì giữ mật khẩu cũ)
    private String password;

    // Vai trò: "USER" hoặc "ADMIN"
    private String role;

    // Trạng thái hoạt động (true = đang hoạt động, false = bị khóa)
    private Boolean active;
}
