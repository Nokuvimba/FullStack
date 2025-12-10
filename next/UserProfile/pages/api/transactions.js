// pages/api/transactions.js
const BASE_URL = 'http://localhost:8000';

export default async function handler(req, res) {
  const { method, query, body } = req;

  try {
    if (method === 'GET') {
      const { accountNumber, limit, offset } = query;
      let url;

      if (accountNumber) {
        // transactions for one account
        url = `${BASE_URL}/accounts/by-number/${accountNumber}/transactions`;
      } else {
        // all transactions
        const params = new URLSearchParams();
        if (limit) params.append('limit', limit);
        if (offset) params.append('offset', offset);
        const qs = params.toString();
        url = `${BASE_URL}/transactions${qs ? `?${qs}` : ''}`;
      }

      const response = await fetch(url);
      const data = await response.json();
      return res.status(response.status).json(data);
    }

    if (method === 'POST') {
      const { kind, accountNumber, toAccountNumber, amount, description } = body;

      if (!kind || !accountNumber || amount == null) {
        return res.status(400).json({
          message:
            'kind, accountNumber and amount are required (kind = deposit | withdraw | transfer)',
        });
      }

      let path;
      if (kind === 'deposit') {
        path = `/accounts/by-number/${accountNumber}/deposit`;
      } else if (kind === 'withdraw') {
        path = `/accounts/by-number/${accountNumber}/withdraw`;
      } else if (kind === 'transfer') {
        if (!toAccountNumber) {
          return res
            .status(400)
            .json({ message: 'toAccountNumber is required for transfer' });
        }
        path = `/accounts/by-number/${accountNumber}/transfer`;
      } else {
        return res
          .status(400)
          .json({ message: 'Invalid kind. Use deposit, withdraw or transfer.' });
      }

      const proxyBody =
        kind === 'transfer'
          ? { toAccountNumber, amount, description }
          : { amount, description };

      const response = await fetch(`${BASE_URL}${path}`, {
        method: 'POST',
        body: JSON.stringify(proxyBody),
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await response.json();
      return res.status(response.status).json(data);
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end(`Method ${method} Not Allowed`);
  } catch (err) {
    console.error('Transactions API proxy error:', err);
    return res.status(500).json({ message: 'Transactions API proxy error' });
  }
}
