// utils/api.js
export const API_BASE = "https://pos-dala.vercel.app";

// Save a transaction (sale) on your Next.js backend
export async function createTransaction(payload) {
  const res = await fetch(`${API_BASE}/api/transactions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    console.log("Transaction error:", await res.text());
    throw new Error("Failed to create transaction");
  }

  return await res.json(); // expect backend to return a transaction/receipt object
}


export async function getProducts() {
  try {
    const res = await fetch(`${API_BASE}/api/products`);
    const data = await res.json();
    return data.products || []; 
  } catch (error) {
    console.log("Error fetching products:", error);
    return [];
  }
}