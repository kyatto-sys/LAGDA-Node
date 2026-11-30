require('dotenv').config();
const express = require('express');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

app.use(express.json());
app.use(express.static('public'));
app.get('/', (req, res) => res.redirect('/scan.html'));

// GET: retrieve all logs
app.get('/api/logs', async (req, res) => {
  const { data, error } = await supabase
    .from('logs')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.status(200).json(data);
});

// POST: save a new log
app.post('/api/logs', async (req, res) => {
  const { entry_code, gate_type } = req.body;
  const entryCode = typeof entry_code === 'string' ? entry_code.trim().toUpperCase() : '';

  if (!entryCode || !gate_type) {
    return res.status(400).json({ error: 'entry_code and gate_type are required' });
  }
  if (!['entry', 'exit'].includes(gate_type)) {
    return res.status(400).json({ error: 'gate_type must be entry or exit' });
  }
  // Sticker numbers are exactly six characters in XXX-XXX format.
  if (!/^[A-Z0-9]{3}-[A-Z0-9]{3}$/.test(entryCode)) {
    return res.status(400).json({ error: 'entry_code must be 6 characters in XXX-XXX format' });
  }

  const { data, error } = await supabase
    .from('logs')
    .insert({ entry_code: entryCode, gate_type })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});