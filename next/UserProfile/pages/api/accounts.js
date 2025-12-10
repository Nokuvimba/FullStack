// pages/api/accounts.js
const BASE_URL = 'http://localhost:8000';

export default async function handler(req, res) {
  const { method, query, body } = req;

  try {
    if (method === 'POST') {
      // Create a new account
      const response = await fetch(`${BASE_URL}/accounts`, {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await response.json();
      return res.status(response.status).json(data);
    }

    if (method === 'GET') {
      const { accountNumber, id, limit, offset } = query;
      let url;

      if (accountNumber) {
        // fetch by account number
        url = `${BASE_URL}/accounts/by-number/${accountNumber}`;
      } else if (id) {
        // fetch by Mongo _id
        url = `${BASE_URL}/accounts/${id}`;
      } else {
        // list accounts
        const params = new URLSearchParams();
        if (limit) params.append('limit', limit);
        if (offset) params.append('offset', offset);
        const qs = params.toString();
        url = `${BASE_URL}/accounts${qs ? `?${qs}` : ''}`;
      }

      const response = await fetch(url);
      const data = await response.json();
      return res.status(response.status).json(data);
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end(`Method ${method} Not Allowed`);
  } catch (err) {
    console.error('Accounts API proxy error:', err);
    return res.status(500).json({ message: 'Accounts API proxy error' });
  }
}
