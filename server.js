// server.js
const express = require('express');
const path = require('path');
const app = express();
const port = 3000;

let savedData = {
  months: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
  income: Array(12).fill(0),
  expenses: Array(12).fill(0)
};

let clients = []; // connected SSE clients

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API: Get saved data
app.get('/api/data', (req, res) => {
  res.json({
    months: savedData.months,
    income: savedData.income,
    expenses: savedData.expenses
  });
});

// API: Save data
app.post('/api/data', (req, res) => {
  const { income, expenses } = req.body;

  if (!Array.isArray(income) || !Array.isArray(expenses) || income.length !== 12 || expenses.length !== 12) {
    return res.status(400).json({ error: 'income and expenses must be arrays of length 12.' });
  }

  for (let i = 0; i < 12; i++) {
    const inc = Number(income[i]);
    const exp = Number(expenses[i]);
    if (!Number.isFinite(inc) || !Number.isFinite(exp) || inc < 0 || exp < 0) {
      return res.status(400).json({ error: `Values must be non-negative numbers. Problem at index ${i}.` });
    }
  }

  // Keep months fixed, only update income/expenses
  savedData.income = income.map(Number);
  savedData.expenses = expenses.map(Number);

  // Notify all SSE clients of new data
  const dataToSend = {
    months: savedData.months,
    income: savedData.income,
    expenses: savedData.expenses
  };

  clients.forEach(res => res.write(`data: ${JSON.stringify(dataToSend)}\n\n`));

  res.json({ ok: true, data: dataToSend });
});

// SSE endpoint for live updates
app.get('/events', (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive'
  });
  res.flushHeaders();

  // Immediately send current data on connect
  res.write(`data: ${JSON.stringify(savedData)}\n\n`);

  clients.push(res);

  req.on('close', () => {
    clients = clients.filter(c => c !== res);
  });
});

app.listen(port, () => {
  console.log(`✅ Harsha Calculations running at http://localhost:${port}`);
});
