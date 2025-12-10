// pages/api/order-items.js
const BASE_URL = 'http://localhost:8000';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const response = await fetch(`${BASE_URL}/order-items`);
      const data = await response.json();
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const response = await fetch(`${BASE_URL}/order-items`, {
        method: 'POST',
        body: JSON.stringify(req.body),
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();
      return res.status(response.status).json(data);
    }

    if (req.method === 'PUT') {
      const response = await fetch(`${BASE_URL}/order-items`, {
        method: 'PUT',
        body: JSON.stringify(req.body),
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();
      return res.status(response.status).json(data);
    }

    if (req.method === 'DELETE') {
      const { itemId } = req.body;
      const response = await fetch(`${BASE_URL}/order-items/${itemId}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      return res.status(response.status).json(data);
    }

    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'API error' });
  }
}
