package com.hieuvolaptrinh.Heatly_Store.Controller;

import org.springframework.web.bind.annotation.RestController;

import com.hieuvolaptrinh.Heatly_Store.Request.AddressRequest;
import com.hieuvolaptrinh.Heatly_Store.Request.AdminUserRequest;
import com.hieuvolaptrinh.Heatly_Store.Request.UserRequest;
import com.hieuvolaptrinh.Heatly_Store.Response.Notification;
import com.hieuvolaptrinh.Heatly_Store.Response.UserResponse;
import com.hieuvolaptrinh.Heatly_Store.Response.UserResponse.AddressResponse;
import com.hieuvolaptrinh.Heatly_Store.Service.UserService;
import com.hieuvolaptrinh.Heatly_Store.Util.ApiMessage;

import jakarta.validation.Valid;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // của user
    @GetMapping("")
    @ApiMessage("Lấy thông tin người dùng thành công")
    public ResponseEntity<UserResponse> getInfor(@AuthenticationPrincipal UserDetails userDetails) {

        UserResponse userResponse = userService.getUserInfor(userDetails);
        if (userResponse == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(userResponse);
    }

    @GetMapping("/admin")
    @ApiMessage("Lấy danh sách tất cả người dùng thành công")
    public ResponseEntity<List<UserResponse>> getAllUser() {
        List<UserResponse> listUser = this.userService.getAllUser();
        return ResponseEntity.ok(listUser);
    }

    @PostMapping("/admin")
    @ApiMessage("Tạo người dùng mới thành công")
    public ResponseEntity<UserResponse> createUserByAdmin(@Valid @RequestBody AdminUserRequest request) {
        UserResponse created = this.userService.createUserByAdmin(request);
        return ResponseEntity.ok(created);
    }

    @PutMapping("/admin/{userId}")
    @ApiMessage("Cập nhật thông tin người dùng thành công")
    public ResponseEntity<UserResponse> updateUserByAdmin(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Integer userId,
            @Valid @RequestBody AdminUserRequest request) {
        Integer currentAdminId = userDetails != null ? Integer.parseInt(userDetails.getUsername()) : null;
        UserResponse updated = this.userService.updateUserByAdmin(userId, request, currentAdminId);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/admin/{userId}/status")
    @ApiMessage("Cập nhật trạng thái tài khoản thành công")
    public ResponseEntity<UserResponse> toggleUserStatusByAdmin(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Integer userId,
            @RequestParam boolean active) {
        Integer currentAdminId = userDetails != null ? Integer.parseInt(userDetails.getUsername()) : null;
        UserResponse updated = this.userService.toggleUserStatusByAdmin(userId, active, currentAdminId);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/admin/{userId}")
    @ApiMessage("Xóa người dùng thành công")
    public ResponseEntity<Notification> deleteUserByAdmin(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Integer userId) {
        Integer currentAdminId = userDetails != null ? Integer.parseInt(userDetails.getUsername()) : null;
        String result = this.userService.deleteUserByAdmin(userId, currentAdminId);
        return ResponseEntity.ok(new Notification(result));
    }

    // update user
    @PutMapping("")
    @ApiMessage("Cập nhật thông tin người dùng thành công")
    public ResponseEntity<UserResponse> updateUser(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody UserRequest userRequest) {

        UserResponse updatedUser = userService.updateUser(userDetails, userRequest);
        if (updatedUser == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(updatedUser);
    }

    // add address
    @PostMapping("/address")
    @ApiMessage("Thêm địa chỉ người dùng thành công")
    public ResponseEntity<AddressResponse> addAddress(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody AddressRequest addressRequest) {
        AddressResponse addressResponse = userService.addAddress(userDetails, addressRequest);
        return ResponseEntity.ok(addressResponse);
    }

    // delete address
    @DeleteMapping("/address/{addressId}")
    @ApiMessage("Xóa địa chỉ người dùng thành công")
    public ResponseEntity<Notification> deleteAddress(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Integer addressId) {
        String result = userService.deleteAddress(userDetails, addressId);
        return ResponseEntity.ok(new Notification(result));
    }

    // update address
    @PutMapping("/address/{addressId}")
    @ApiMessage("Cập nhật địa chỉ người dùng thành công")
    public ResponseEntity<AddressResponse> updateAddress(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Integer addressId,
            @Valid @RequestBody AddressRequest addressRequest) {
        AddressResponse updatedAddress = userService.updateAddress(userDetails, addressId, addressRequest);
        if (updatedAddress == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(updatedAddress);
    }

    // get all address
    @GetMapping("/address")
    @ApiMessage("Lấy tất cả địa chỉ của người dùng thành công")
    public ResponseEntity<List<AddressResponse>> getAllAddress(@AuthenticationPrincipal UserDetails userDetails) {
        List<AddressResponse> listAddress = userService.getAllAddress(userDetails);
        if (listAddress == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(listAddress);
    }
}
