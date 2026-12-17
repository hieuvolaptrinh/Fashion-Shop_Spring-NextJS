"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "sonner";
import {
  getAllUsersAdmin,
  createUserAdmin,
  updateUserAdmin,
  toggleUserStatusAdmin,
  deleteUserAdmin,
} from "@/core/apis/user";
import { getStoredUser } from "@/core/lib/authUtils";
import type { UserResponse, AdminUserPayload } from "@/core/lib/type";
import type { PaginationModel } from "@/core/components/feature/admin/common/AdminDataTable";

export type UserRoleFilter = "ALL" | "ADMIN" | "USER";
export type UserStatusFilter = "ALL" | "ACTIVE" | "LOCKED";

export const isUserActive = (user: UserResponse): boolean => {
  if (typeof user.active === "boolean") return user.active;
  if (typeof user.isActive === "boolean") return user.isActive;
  return false;
};

export const isUserAdmin = (user: UserResponse): boolean => {
  return (user.roles ?? []).some((r) => r.toUpperCase() === "ADMIN");
};

export function useUserManager() {
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [roleFilter, setRoleFilter] = useState<UserRoleFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<UserStatusFilter>("ALL");
  const [paginationModel, setPaginationModel] = useState<PaginationModel>({
    page: 0,
    pageSize: 10,
  });

  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  // Add / Edit Dialog
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<UserResponse | null>(null);

  // Detail Dialog
  const [detailUser, setDetailUser] = useState<UserResponse | null>(null);

  // Delete Dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);
  const [userToDelete, setUserToDelete] = useState<UserResponse | null>(null);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [togglingUserId, setTogglingUserId] = useState<number | null>(null);

  useEffect(() => {
    try {
      const raw = getStoredUser();
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.userId) setCurrentUserId(Number(parsed.userId));
      }
    } catch {
      // ignore
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllUsersAdmin();
      setUsers(data || []);
    } catch (error) {
      console.error("Lỗi khi tải danh sách người dùng:", error);
      toast.error("Không thể tải danh sách người dùng");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Reset về trang 1 khi thay đổi bộ lọc
  useEffect(() => {
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
  }, [searchQuery, roleFilter, statusFilter]);

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (query) {
        const matchName = (u.fullName || "").toLowerCase().includes(query);
        const matchPhone = (u.phoneNumber || "").toLowerCase().includes(query);
        const matchId = String(u.userId).includes(query);
        if (!matchName && !matchPhone && !matchId) return false;
      }

      if (roleFilter === "ADMIN" && !isUserAdmin(u)) return false;
      if (roleFilter === "USER" && isUserAdmin(u)) return false;

      const active = isUserActive(u);
      if (statusFilter === "ACTIVE" && !active) return false;
      if (statusFilter === "LOCKED" && active) return false;

      return true;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  const paginatedUsers = useMemo(() => {
    const start = paginationModel.page * paginationModel.pageSize;
    return filteredUsers.slice(start, start + paginationModel.pageSize);
  }, [filteredUsers, paginationModel]);

  const stats = useMemo(() => {
    const total = users.length;
    const activeCount = users.filter((u) => isUserActive(u)).length;
    const lockedCount = total - activeCount;
    const adminCount = users.filter((u) => isUserAdmin(u)).length;

    return {
      total,
      activeCount,
      lockedCount,
      adminCount,
    };
  }, [users]);

  const handleAdd = () => {
    setEditingUser(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (user: UserResponse) => {
    setEditingUser(user);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    if (isSubmitting) return;
    setIsDialogOpen(false);
    setEditingUser(null);
  };

  const handleSave = async (payload: AdminUserPayload) => {
    setIsSubmitting(true);
    try {
      if (editingUser) {
        await updateUserAdmin(editingUser.userId, payload);
        toast.success(`Đã cập nhật tài khoản "${payload.fullName}" thành công!`);
      } else {
        await createUserAdmin(payload);
        toast.success(`Đã tạo tài khoản "${payload.fullName}" thành công!`);
      }
      setIsDialogOpen(false);
      setEditingUser(null);
      await fetchUsers();
    } catch (error: any) {
      console.error("Lỗi khi lưu người dùng:", error);
      const msg =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "Không thể lưu thông tin người dùng";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (user: UserResponse) => {
    if (currentUserId && user.userId === currentUserId) {
      toast.warning("Bạn không thể tự khóa tài khoản của chính mình");
      return;
    }

    const nextActive = !isUserActive(user);
    setTogglingUserId(user.userId);
    try {
      await toggleUserStatusAdmin(user.userId, nextActive);
      toast.success(
        nextActive
          ? `Đã mở khóa tài khoản "${user.fullName}"`
          : `Đã khóa tài khoản "${user.fullName}"`
      );
      await fetchUsers();
    } catch (error: any) {
      console.error("Lỗi khi cập nhật trạng thái:", error);
      const msg =
        error?.response?.data?.message || "Không thể thay đổi trạng thái tài khoản";
      toast.error(msg);
    } finally {
      setTogglingUserId(null);
    }
  };

  const handleDelete = (user: UserResponse) => {
    if (currentUserId && user.userId === currentUserId) {
      toast.warning("Bạn không thể tự xóa tài khoản của chính mình");
      return;
    }
    setUserToDelete(user);
    setIsDeleteDialogOpen(true);
  };

  const handleCancelDelete = () => {
    if (isSubmitting) return;
    setIsDeleteDialogOpen(false);
    setUserToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    setIsSubmitting(true);
    try {
      await deleteUserAdmin(userToDelete.userId);
      toast.success(`Đã xóa người dùng "${userToDelete.fullName}" thành công!`);
      setIsDeleteDialogOpen(false);
      setUserToDelete(null);
      await fetchUsers();
    } catch (error: any) {
      console.error("Lỗi khi xóa người dùng:", error);
      const msg =
        error?.response?.data?.message || "Không thể xóa người dùng này";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setRoleFilter("ALL");
    setStatusFilter("ALL");
  };

  return {
    users: paginatedUsers,
    totalRows: filteredUsers.length,
    loading,
    currentUserId,
    searchQuery,
    setSearchQuery,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    handleResetFilters,
    paginationModel,
    setPaginationModel,
    stats,
    // Add/Edit Dialog
    isDialogOpen,
    editingUser,
    isSubmitting,
    handleAdd,
    handleEdit,
    handleCloseDialog,
    handleSave,
    // Detail Dialog
    detailUser,
    setDetailUser,
    // Toggle Status
    togglingUserId,
    handleToggleStatus,
    // Delete Dialog
    isDeleteDialogOpen,
    userToDelete,
    handleDelete,
    handleCancelDelete,
    handleConfirmDelete,
    // Refresh
    refreshUsers: fetchUsers,
  };
}
