const express = require('express');
const cors = require('cors');
const twilio = require('twilio');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

const MOOD_THRESHOLD = 3;
const moodMap = {};

app.post('/api/mood-check', (req, res) => {
  const { studentPhone } = req.body;

  if (!studentPhone) return res.status(400).json({ message: 'Missing phone number' });

  moodMap[studentPhone] = (moodMap[studentPhone] || 0) + 1;

  if (moodMap[studentPhone] === MOOD_THRESHOLD) {
    client.messages
      .create({
        body: `Alert: ${studentPhone} has recorded 'low' mood 3 times this week.`,
        from: process.env.TWILIO_PHONE,
        to: process.env.COUNSELOR_PHONE,
      })
      .then(() => res.json({ alertSent: true }))
      .catch(error => {
        console.error(error);
        res.status(500).json({ message: 'Failed to send SMS' });
      });
  } else {
    res.json({ alertSent: false });
  }
});

app.get('/', (req, res) => {
  res.send('MindMantra backend running');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));