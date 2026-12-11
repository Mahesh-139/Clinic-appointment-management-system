import api from "./api";

export async function getAdminDashboardStats() {
  const { data } = await api.get("/admin/dashboard/stats");
  return data;
}

export async function getAdminDoctors(statusFilter) {
  const params = statusFilter && statusFilter !== "all" ? { status: statusFilter } : {};
  const { data } = await api.get("/admin/doctors", { params });
  return data;
}

export async function approveDoctor(doctorId) {
  const { data } = await api.patch(`/admin/doctors/${doctorId}/approve`);
  return data;
}

export async function rejectDoctor(doctorId, rejectionReason) {
  const { data } = await api.patch(`/admin/doctors/${doctorId}/reject`, {
    rejection_reason: rejectionReason,
  });
  return data;
}

export async function getAdminEnquiries(statusFilter) {
  const params = statusFilter && statusFilter !== "all" ? { status: statusFilter } : {};
  const { data } = await api.get("/admin/enquiries", { params });
  return data;
}

export async function updateAdminEnquiry(enquiryId, payload) {
  const { data } = await api.patch(`/admin/enquiries/${enquiryId}`, payload);
  return data;
}

export async function getAdminBugs(filters = {}) {
  const params = {};
  if (filters.status && filters.status !== "all") params.status = filters.status;
  if (filters.category && filters.category !== "all") params.category = filters.category;
  if (filters.reporter_role && filters.reporter_role !== "all") {
    params.reporter_role = filters.reporter_role;
  }
  const { data } = await api.get("/admin/bugs", { params });
  return data;
}

export async function getAdminBugDetail(bugId) {
  const { data } = await api.get(`/admin/bugs/${bugId}`);
  return data;
}

export async function updateAdminBug(bugId, payload) {
  const { data } = await api.patch(`/admin/bugs/${bugId}`, payload);
  return data;
}

export async function getAdminActivityLogs(limit = 100) {
  const { data } = await api.get("/admin/activity-logs", { params: { limit } });
  return data;
}

export async function getAdminProfile() {
  const { data } = await api.get("/admin/profile");
  return data;
}

export async function updateAdminProfile(payload) {
  const { data } = await api.put("/admin/profile", payload);
  return data;
}

export async function changeAdminPassword(payload) {
  await api.patch("/admin/profile/password", payload);
}
