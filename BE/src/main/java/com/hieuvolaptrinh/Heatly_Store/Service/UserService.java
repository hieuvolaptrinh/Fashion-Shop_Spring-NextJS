package com.hieuvolaptrinh.Heatly_Store.Service;

import com.hieuvolaptrinh.Heatly_Store.Model.Address;
import com.hieuvolaptrinh.Heatly_Store.Model.User;
import com.hieuvolaptrinh.Heatly_Store.Model.Role;
import com.hieuvolaptrinh.Heatly_Store.Model.Cart;
import com.hieuvolaptrinh.Heatly_Store.Repository.UserRepository;
import com.hieuvolaptrinh.Heatly_Store.Repository.RoleRepository;
import com.hieuvolaptrinh.Heatly_Store.Repository.CartRepository;
import com.hieuvolaptrinh.Heatly_Store.Repository.CommentRepository;
import com.hieuvolaptrinh.Heatly_Store.Request.AddressRequest;
import com.hieuvolaptrinh.Heatly_Store.Request.AdminUserRequest;
import com.hieuvolaptrinh.Heatly_Store.Request.RegisterRequest;
import com.hieuvolaptrinh.Heatly_Store.Request.UserRequest;
import com.hieuvolaptrinh.Heatly_Store.Response.UserResponse;
import com.hieuvolaptrinh.Heatly_Store.Response.UserResponse.AddressResponse;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.ArrayList;
import java.util.stream.Collectors;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final AddressService addressService;
    private final RoleRepository roleRepository;
    private final CartRepository cartRepository;
    private final CommentRepository commentRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, AddressService addressService,
                       RoleRepository roleRepository, CartRepository cartRepository,
                       CommentRepository commentRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.addressService = addressService;
        this.roleRepository = roleRepository;
        this.cartRepository = cartRepository;
        this.commentRepository = commentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(rollbackFor = Exception.class)
    public User authenticateUser(String phoneNumber, String rawPassword) {
        User user = userRepository.findByPhoneNumber(phoneNumber)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số điện thoại hoặc mật khẩu không chính xác"));

        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tài khoản của bạn đã bị khóa hoặc chưa kích hoạt");
        }

        // Tương thích ngược: nếu tài khoản cũ trong DB chưa có password và nhập "123456", tự động tạo hash và cho qua
        if (user.getPassword() == null || user.getPassword().isBlank()) {
            if ("123456".equals(rawPassword)) {
                user.setPassword(passwordEncoder.encode("123456"));
                userRepository.save(user);
                return user;
            } else {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số điện thoại hoặc mật khẩu không chính xác");
            }
        }

        if (!passwordEncoder.matches(rawPassword, user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số điện thoại hoặc mật khẩu không chính xác");
        }

        return user;
    }

    @Transactional(readOnly = true)
    public User fetchUserLogin(String identifier) {
        Optional<User> userOptional;
        userOptional = userRepository.findByPhoneNumber(identifier);
        return userOptional.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "User not found"));
    }

    @Transactional(rollbackFor = Exception.class)
    public String registerUser(RegisterRequest registerRequest) throws Exception {

        Optional<User> existingUser = userRepository.findByPhoneNumber(registerRequest.getPhoneNumber());
        if (existingUser.isPresent()) {
            throw new Exception("Số điện thoại đã được sử dụng");
        }
        User newUser = new User();
        newUser.setPhoneNumber(registerRequest.getPhoneNumber());
        newUser.setFullName(registerRequest.getFullName());
        newUser.setPassword(passwordEncoder.encode(registerRequest.getPassword()));
        newUser.setActive(true);

        Role defaultRole = roleRepository.findByRoleName("USER")
                .orElseThrow(() -> new RuntimeException("Default role USER not found"));

        List<Role> roles = new ArrayList<>();
        roles.add(defaultRole);
        newUser.setListRoles(roles);

        User savedUser = userRepository.save(newUser);

        Cart cart = new Cart();
        cart.setUser(savedUser);
        cart.setListCartDetails(new ArrayList<>());
        Cart savedCart = cartRepository.save(cart);

        savedUser.setCart(savedCart);

        if (registerRequest.getAddressRequest() != null) {
            Address address = addressService.createAddress(registerRequest.getAddressRequest(), savedUser);
            if (savedUser.getBaseAddresses() == null) {
                savedUser.setBaseAddresses(new ArrayList<>());
            }
            savedUser.getBaseAddresses().add(address);
        }
        User finalUser = userRepository.save(savedUser);
        return "Đăng ký thành công với số điện thoại: " + finalUser.getPhoneNumber();
    }

    @Transactional(readOnly = true)
    public UserResponse getUserInfor(UserDetails userDetails) {
        Integer userId = Integer.parseInt(userDetails.getUsername());
        return userRepository.findByUserId(userId)
                .map(UserService::convertToUserResponse)
                .orElse(null);
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getAllUser() {
        List<User> users = userRepository.findAll();
        return convertToUserResponseList(users);
    }

    /**
     * Admin: Tạo mới người dùng
     */
    @Transactional(rollbackFor = Exception.class)
    public UserResponse createUserByAdmin(AdminUserRequest request) {
        if (request.getPassword() == null || request.getPassword().trim().length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu phải có ít nhất 6 ký tự");
        }

        if (userRepository.findByPhoneNumber(request.getPhoneNumber().trim()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số điện thoại đã được sử dụng");
        }

        String roleName = (request.getRole() != null && request.getRole().equalsIgnoreCase("ADMIN"))
                ? "ADMIN"
                : "USER";
        Role role = roleRepository.findByRoleName(roleName)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không tìm thấy vai trò: " + roleName));

        User newUser = new User();
        newUser.setFullName(request.getFullName().trim());
        newUser.setPhoneNumber(request.getPhoneNumber().trim());
        newUser.setPassword(passwordEncoder.encode(request.getPassword().trim()));
        newUser.setActive(request.getActive() == null || request.getActive());

        List<Role> roles = new ArrayList<>();
        roles.add(role);
        newUser.setListRoles(roles);

        User savedUser = userRepository.save(newUser);

        Cart cart = new Cart();
        cart.setUser(savedUser);
        cart.setListCartDetails(new ArrayList<>());
        Cart savedCart = cartRepository.save(cart);

        savedUser.setCart(savedCart);
        User finalUser = userRepository.save(savedUser);
        return convertToUserResponse(finalUser);
    }

    /**
     * Admin: Cập nhật thông tin, vai trò, mật khẩu, trạng thái người dùng
     */
    @Transactional(rollbackFor = Exception.class)
    public UserResponse updateUserByAdmin(Integer userId, AdminUserRequest request, Integer currentAdminId) {
        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng với ID: " + userId));

        String newPhone = request.getPhoneNumber().trim();
        Optional<User> existingWithPhone = userRepository.findByPhoneNumber(newPhone);
        if (existingWithPhone.isPresent() && existingWithPhone.get().getUserId() != userId) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số điện thoại đã được sử dụng bởi tài khoản khác");
        }

        if (currentAdminId != null && currentAdminId.equals(userId)) {
            if (Boolean.FALSE.equals(request.getActive())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Bạn không thể tự khóa tài khoản của chính mình");
            }
            if (request.getRole() != null && !request.getRole().equalsIgnoreCase("ADMIN")) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Bạn không thể tự hạ quyền quản trị của chính mình");
            }
        }

        user.setFullName(request.getFullName().trim());
        user.setPhoneNumber(newPhone);

        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            if (request.getPassword().trim().length() < 6) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu mới phải có ít nhất 6 ký tự");
            }
            user.setPassword(passwordEncoder.encode(request.getPassword().trim()));
        }

        if (request.getActive() != null) {
            user.setActive(request.getActive());
        }

        if (request.getRole() != null && !request.getRole().isBlank()) {
            String roleName = request.getRole().equalsIgnoreCase("ADMIN") ? "ADMIN" : "USER";
            Role role = roleRepository.findByRoleName(roleName)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không tìm thấy vai trò: " + roleName));
            List<Role> roles = new ArrayList<>();
            roles.add(role);
            user.setListRoles(roles);
        }

        User updatedUser = userRepository.save(user);
        return convertToUserResponse(updatedUser);
    }

    /**
     * Admin: Khóa hoặc mở khóa nhanh tài khoản người dùng
     */
    @Transactional(rollbackFor = Exception.class)
    public UserResponse toggleUserStatusByAdmin(Integer userId, boolean active, Integer currentAdminId) {
        if (currentAdminId != null && currentAdminId.equals(userId) && !active) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Bạn không thể tự khóa tài khoản của chính mình");
        }

        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng với ID: " + userId));

        user.setActive(active);
        User updatedUser = userRepository.save(user);
        return convertToUserResponse(updatedUser);
    }

    /**
     * Admin: Xóa người dùng (chặn tự xóa hoặc xóa người dùng đã có đơn hàng)
     */
    @Transactional(rollbackFor = Exception.class)
    public String deleteUserByAdmin(Integer userId, Integer currentAdminId) {
        if (currentAdminId != null && currentAdminId.equals(userId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Bạn không thể tự xóa tài khoản của chính mình");
        }

        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng với ID: " + userId));

        if (user.getListOrders() != null && !user.getListOrders().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Không thể xóa người dùng đã có " + user.getListOrders().size() + " đơn hàng. Vui lòng khóa tài khoản thay vì xóa."
            );
        }

        var userComments = commentRepository.findByUser_UserId(userId);
        if (userComments != null && !userComments.isEmpty()) {
            commentRepository.deleteAll(userComments);
        }

        if (user.getListRoles() != null) {
            user.getListRoles().clear();
        }
        userRepository.delete(user);
        return "Xóa người dùng thành công";
    }

    /**
     * Update user information
     */
    @Transactional(rollbackFor = Exception.class)
    public UserResponse updateUser(UserDetails userDetails, UserRequest userRequest) {
        Integer userId = Integer.parseInt(userDetails.getUsername());

        return userRepository.findByUserId(userId)
                .map(user -> {
                    user.setPhoneNumber(userRequest.getPhoneNumber());
                    user.setFullName(userRequest.getFullName());

                    User updatedUser = userRepository.save(user);
                    return convertToUserResponse(updatedUser);
                })
                .orElse(null);
    }

    /**
     * Add new address for user
     */
    @Transactional(rollbackFor = Exception.class)
    public AddressResponse addAddress(UserDetails userDetails, AddressRequest addressRequest) {
        Integer userId = Integer.parseInt(userDetails.getUsername());

        return userRepository.findByUserId(userId)
                .map(user -> {
                    Address address = addressService.createAddress(addressRequest, user);
                    return convertToAddressResponse(address);
                }).orElseThrow(() -> new RuntimeException("User not found"));
    }

    /**
     * Delete address by id
     */
    @Transactional(rollbackFor = Exception.class)
    public String deleteAddress(UserDetails userDetails, Integer addressId) {
        Integer userId = Integer.parseInt(userDetails.getUsername());

        if (!userRepository.findByUserId(userId).isPresent()) {
            throw new RuntimeException("User not found with id: " + userId);
        }

        boolean isDeleted = addressService.deleteAddress(addressId, userId);
        return isDeleted ? "Xóa địa chỉ thành công" : "Không tìm thấy địa chỉ hoặc không có quyền xóa";
    }

    /**
     * Update address
     */
    @Transactional(rollbackFor = Exception.class)
    public AddressResponse updateAddress(UserDetails userDetails, Integer addressId, AddressRequest addressRequest) {
        Integer userId = Integer.parseInt(userDetails.getUsername());

        if (!userRepository.findByUserId(userId).isPresent()) {
            return null;
        }

        Address updatedAddress = addressService.updateAddress(addressId, addressRequest, userId);
        return updatedAddress != null ? convertToAddressResponse(updatedAddress) : null;
    }

    /**
     * Get all addresses for user
     */
    @Transactional(readOnly = true)
    public List<AddressResponse> getAllAddress(UserDetails userDetails) {
        Integer userId = Integer.parseInt(userDetails.getUsername());

        return userRepository.findByUserId(userId)
                .map(user -> {
                    List<Address> addresses = addressService.getAllAddressByUserId(userId);
                    return convertToAddressResponseList(addresses);
                })
                .orElse(null);
    }

    public static UserResponse convertToUserResponse(User user) {
        if (user == null) {
            return null;
        }

        UserResponse response = new UserResponse();
        response.setUserId(user.getUserId());
        response.setActive(user.isActive());
        response.setPhoneNumber(user.getPhoneNumber());
        response.setFullName(user.getFullName());
        response.setOauthProvider(user.getOauthProvider());
        response.setTotalOrders(user.getListOrders() != null ? user.getListOrders().size() : 0);
        if (user.getListRoles() != null) {
            List<String> roleNames = user.getListRoles().stream()
                    .map(Role::getRoleName)
                    .collect(Collectors.toList());
            response.setRoles(roleNames);
        } else {
            response.setRoles(new ArrayList<>());
        }
        if (user.getBaseAddresses() != null) {
            List<AddressResponse> addressResponses = user.getBaseAddresses().stream()
                    .map(UserService::convertToAddressResponse)
                    .collect(Collectors.toList());
            response.setListAddress(addressResponses);
        }

        return response;
    }

    /**
     * Convert Address entity to AddressResponse DTO
     */
    public static AddressResponse convertToAddressResponse(Address address) {
        if (address == null) {
            return null;
        }

        AddressResponse response = new AddressResponse();
        response.setAddressId(address.getAddressId());
        response.setAddressName(address.getStreetName());
        response.setDistrictName(address.getDistrictName());
        response.setProvinceName(address.getProvinceName());
        response.setWardName(address.getWardName());
        response.setProvinceCode(address.getProvinceCode());
        response.setWardCode(address.getWardCode());
        return response;
    }

    /**
     * Convert list of Address entities to list of AddressResponse DTOs
     */
    public static List<AddressResponse> convertToAddressResponseList(List<Address> addresses) {
        if (addresses == null) {
            return null;
        }
        return addresses.stream()
                .map(UserService::convertToAddressResponse)
                .collect(Collectors.toList());
    }

    public static List<UserResponse> convertToUserResponseList(List<User> users) {
        if (users == null) {
            return null;
        }
        return users.stream()
                .map(UserService::convertToUserResponse)
                .collect(Collectors.toList());
    }
}
