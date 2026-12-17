import { http } from "@/core/lib/apiClient";
import { API_ENDPOINTS } from "@/core/constants";
import type {
  UserResponse,
  AdminUserPayload,
  AddressRequest,
  AddressResponse,
} from "@/core/lib/type";
import { registerApi, type RegisterPayload } from "@/core/apis/auth";

/**
 * Lấy thông tin chi tiết của người dùng đang đăng nhập
 * Token Bearer được Request Interceptor của apiClient tự động gắn kèm.
 */
export const getUser = async (): Promise<UserResponse> => {
  try {
    const res = await http.get<UserResponse | { data: UserResponse }>(
      API_ENDPOINTS.USERS.BASE
    );
    return (res as any)?.data ?? res;
  } catch (error) {
    console.error("Lỗi khi tải thông tin người dùng:", error);
    throw error;
  }
};

/**
 * Thêm địa chỉ mới cho người dùng
 */
export const addAddressApi = async (
  data: AddressRequest
): Promise<AddressResponse> => {
  try {
    const res = await http.post<AddressResponse | { data: AddressResponse }>(
      API_ENDPOINTS.USERS.ADDRESS,
      data
    );
    return (res as any)?.data ?? res;
  } catch (error) {
    console.error("Lỗi khi thêm địa chỉ:", error);
    throw error;
  }
};

/**
 * Cập nhật địa chỉ cho người dùng theo addressId
 */
export const updateAddressApi = async (
  addressId: number,
  data: AddressRequest
): Promise<AddressResponse> => {
  try {
    const res = await http.put<AddressResponse | { data: AddressResponse }>(
      API_ENDPOINTS.USERS.ADDRESS_BY_ID(addressId),
      data
    );
    return (res as any)?.data ?? res;
  } catch (error) {
    console.error(`Lỗi khi cập nhật địa chỉ #${addressId}:`, error);
    throw error;
  }
};

/**
 * Admin: Lấy danh sách toàn bộ người dùng trong hệ thống
 */
export const getAllUsersAdmin = async (): Promise<UserResponse[]> => {
  try {
    const res = await http.get<UserResponse[] | { data: UserResponse[] }>(
      API_ENDPOINTS.USERS.ADMIN
    );
    const list = (res as any)?.data ?? res;
    return Array.isArray(list) ? list : [];
  } catch (error) {
    console.error("Lỗi khi tải danh sách người dùng:", error);
    throw error;
  }
};

/**
 * Admin: Tạo mới tài khoản người dùng
 */
export const createUserAdmin = async (
  payload: AdminUserPayload
): Promise<UserResponse> => {
  const res = await http.post<UserResponse | { data: UserResponse }>(
    API_ENDPOINTS.USERS.ADMIN,
    payload
  );
  return (res as any)?.data ?? res;
};

/**
 * Admin: Cập nhật thông tin, vai trò, mật khẩu người dùng
 */
export const updateUserAdmin = async (
  userId: number,
  payload: AdminUserPayload
): Promise<UserResponse> => {
  const res = await http.put<UserResponse | { data: UserResponse }>(
    API_ENDPOINTS.USERS.ADMIN_BY_ID(userId),
    payload
  );
  return (res as any)?.data ?? res;
};

/**
 * Admin: Khóa hoặc mở khóa nhanh tài khoản người dùng
 */
export const toggleUserStatusAdmin = async (
  userId: number,
  active: boolean
): Promise<UserResponse> => {
  const res = await http.put<UserResponse | { data: UserResponse }>(
    API_ENDPOINTS.USERS.ADMIN_STATUS(userId, active)
  );
  return (res as any)?.data ?? res;
};

/**
 * Admin: Xóa tài khoản người dùng
 */
export const deleteUserAdmin = async (userId: number): Promise<string> => {
  const res = await http.delete<any>(API_ENDPOINTS.USERS.ADMIN_BY_ID(userId));
  return (res as any)?.data?.message ?? (res as any)?.message ?? "Xóa người dùng thành công";
};

/**
 * @deprecated Sử dụng `registerApi` từ `@/core/apis/auth` để có type checking đầy đủ.
 */
export const registerUser = async (userData: RegisterPayload): Promise<string> => {
  return registerApi(userData);
};
