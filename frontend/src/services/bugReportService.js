import api from "./api";

export async function submitBugReport({ title, category, description, screenshot }) {
  const formData = new FormData();
  formData.append("title", title);
  formData.append("category", category);
  formData.append("description", description);
  if (screenshot) {
    formData.append("screenshot", screenshot);
  }
  const { data } = await api.post("/bug-reports", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function getMyBugReports() {
  const { data } = await api.get("/bug-reports/me");
  return data;
}

export async function getBugReportDetail(bugId) {
  const { data } = await api.get(`/bug-reports/${bugId}`);
  return data;
}

export async function fetchBugScreenshotBlobUrl(bugId) {
  const response = await api.get(`/bug-reports/${bugId}/screenshot`, {
    responseType: "blob",
  });
  return URL.createObjectURL(response.data);
}
