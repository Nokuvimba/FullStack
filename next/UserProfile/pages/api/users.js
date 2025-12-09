// /api/users
// Next.js API route that talks to the Node+Mongo microservice

const BASE_URL = 'http://localhost:8000';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const response = await fetch(`${BASE_URL}/users`);
      const data = await response.json();
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      // create new user
      const response = await fetch(`${BASE_URL}/users`, {
        method: 'POST',
        body: JSON.stringify(req.body),
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();
      return res.status(response.status).json(data);
    }

    if (req.method === 'PUT') {
      const { userId, ...rest } = req.body;
      const response = await fetch(`${BASE_URL}/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(rest),
        headers: { 'Content-Type': 'application/json' },
      });
      console.log('PUT /api/users body:', req.body);
      console.log('Sending to microservice:', rest);

      const data = await response.json();
      return res.status(response.status).json(data);
    }

    if (req.method === 'DELETE') {
      const { userId } = req.body;
      const response = await fetch(`${BASE_URL}/users/${userId}`, {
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
