
export const getClientIP = async () => {
  try {
    // Front-end cannot read headers like x-forwarded-for directly.
    // To accurately capture the client IP on the frontend, we use a public API.
    const response = await fetch('https://api.ipify.org?format=json');
    if (!response.ok) return null;
    const data = await response.json();
    return data.ip || null;
  } catch (error) {
    console.warn("Failed to fetch client IP", error);
    return null;
  }
};
