import api from "./api";

export async function submitEnquiry(payload) {
  const { data } = await api.post("/enquiries", payload);
  return data;
}
