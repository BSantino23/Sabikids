export async function requestApi(path, options) {
  const response = await fetch(`/api/${path}`, options);
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    const error = new Error(data?.error || 'No se pudo completar la solicitud');
    error.status = response.status;
    throw error;
  }
  return data;
}
