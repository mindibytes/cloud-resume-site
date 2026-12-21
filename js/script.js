// Paste your visitor counter API URL between the quotes.
const API_URL = "";
const count = document.getElementById("count");

async function showVisitors() {
  if (!API_URL) {
    count.textContent = "unavailable";
    return;
  }
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    // Assumes the API returns something like {"count": 12}
    if (data.count === undefined) throw new Error("No count in response");
    count.textContent = data.count;
  } catch (error) {
    console.error("Visitor counter:", error);
    count.textContent = "unavailable";
  }
}

showVisitors();
