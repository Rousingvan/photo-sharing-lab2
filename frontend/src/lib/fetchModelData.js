/**
 * fetchModel - Fetch a model from the web server.
 *
 * @param {string} url      The URL to issue the GET request.
 *
 */

const BACKEND_URL =
  typeof window !== "undefined" && window.location.origin.includes("-3000.")
    ? window.location.origin.replace("-3000.", "-8081.")
    : "http://localhost:8081";

async function fetchModel(url) {
  try {
    const fullUrl = url.startsWith("http") ? url : `${BACKEND_URL}${url}`;
    const response = await fetch(fullUrl, {
      credentials: "include"
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Fetch model error:", error);
    return null;
  }
}

export default fetchModel;
