const BASE_URL = process.env.API_BASE_URL || "http://127.0.0.1:8000/api";

export async function fetchData(endpoint) {
  const res = await fetch(`${BASE_URL}/${endpoint}/`);
  if (!res.ok) throw new Error(`Failed to fetch ${endpoint}`);
  return res.json();
}

export async function createData(endpoint, data) {
  const res = await fetch(`${BASE_URL}/${endpoint}/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`Failed to create ${endpoint}`);
  return res.json();
}

export async function updateData(endpoint, id, data) {
  const res = await fetch(`${BASE_URL}/${endpoint}/${id}/`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`Failed to update ${endpoint}`);
  return res.json();
}

export async function deleteData(endpoint, id) {
  const res = await fetch(`${BASE_URL}/${endpoint}/${id}/`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(`Failed to delete ${endpoint}`);
  return true;
}
