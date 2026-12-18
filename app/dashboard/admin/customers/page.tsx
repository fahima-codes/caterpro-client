"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, Search } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { UserProfile, UserRole } from "@/types";

export default function AdminCustomersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("customer");
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ role: roleFilter });
      if (search.trim()) qs.set("search", search.trim());
      const res = await apiFetch<{ data: UserProfile[] }>(
        `/api/users/admin/customers?${qs.toString()}`,
        { auth: true }
      );
      setUsers(res.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    const t = setTimeout(loadUsers, 250);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const handleRoleChange = async (user: UserProfile, nextRole: UserRole) => {
    const targetId = user.id || user._id;
    try {
      const res = await apiFetch<{ message: string }>(
        `/api/users/admin/users/${targetId}/role`,
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({ role: nextRole }),
        }
      );
      toast.success(res.message);
      loadUsers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update role");
    }
  };

  return (
    <AuthGuard allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Manage Customers & User Roles"
        subtitle="Search registered customers by name or email and promote accounts to Catering Manager or Admin."
      >
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="pl-10"
            />
          </div>
          <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="customer">Customers Only</option>
            <option value="all">All Roles</option>
            <option value="manager">Catering Managers</option>
            <option value="admin">Admins</option>
          </Select>
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : users.length === 0 ? (
          <EmptyState
            title="No Users Matched"
            description="Adjust your search query or role filter."
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/70 text-xs uppercase tracking-wider text-stone-500">
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Joined</th>
                  <th className="px-5 py-3.5">Current Role</th>
                  <th className="px-5 py-3.5">Change Role</th>
                  <th className="px-5 py-3.5 text-right">Info</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-stone-50/60">
                    <td className="px-5 py-4 font-semibold text-stone-900">
                      {u.name}
                    </td>
                    <td className="px-5 py-4 text-stone-600">{u.email}</td>
                    <td className="px-5 py-4 text-stone-500">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <Badge tone={u.role === "admin" ? "purple" : u.role === "manager" ? "amber" : "neutral"}>
                        {u.role || "customer"}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Select
                        value={u.role || "customer"}
                        onChange={(e) =>
                          handleRoleChange(u, e.target.value as UserRole)
                        }
                        className="h-9 w-36 text-xs"
                      >
                        <option value="customer">Customer</option>
                        <option value="manager">Manager</option>
                        <option value="admin">Admin</option>
                      </Select>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedUser(u)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Modal
          open={Boolean(selectedUser)}
          onClose={() => setSelectedUser(null)}
          title={selectedUser?.name || "Customer Info"}
          maxWidth="max-w-md"
        >
          {selectedUser && (
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-xs text-stone-400">Email</span>
                <p className="font-semibold">{selectedUser.email}</p>
              </div>
              <div>
                <span className="text-xs text-stone-400">Role</span>
                <p className="font-semibold capitalize">{selectedUser.role}</p>
              </div>
              <div>
                <span className="text-xs text-stone-400">Phone</span>
                <p>{selectedUser.phone || "Not provided"}</p>
              </div>
              <div>
                <span className="text-xs text-stone-400">Address</span>
                <p>{selectedUser.address || "Not provided"}</p>
              </div>
              <div>
                <span className="text-xs text-stone-400">Registered</span>
                <p>{formatDate(selectedUser.createdAt)}</p>
              </div>
            </div>
          )}
        </Modal>
      </DashboardShell>
    </AuthGuard>
  );
}
