import api from "./client";

export async function listVehicles(status) {
  const response = await api.get("/vehicles", {
    params: status ? { status } : {}
  });
  return response.data;
}

export async function createVehicle(payload) {
  const response = await api.post("/vehicles", payload);
  return response.data;
}

export async function updateVehicle(id, payload) {
  const response = await api.put(`/vehicles/${id}`, payload);
  return response.data;
}

export async function deleteVehicle(id) {
  await api.delete(`/vehicles/${id}`);
}
