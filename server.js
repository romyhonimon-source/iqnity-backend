const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

// ==========================
// CONFIG
// ==========================

// pindahkan ke ENV kalau bisa (lebih aman)
const FONNTE_API_KEY = process.env.FONNTE_API_KEY || 'fv6dN2cF6JunPZKSodUj';
const OWNER_NUMBER = process.env.OWNER_NUMBER || '6281286511080';

// status pembayaran sementara
let paymentStatus = {
  latest: "waiting"
};

// ==========================
// ROOT (BIAR GA ERROR 404)
// ==========================
app.get('/', (req, res) => {
  res.send('Server aktif 🚀');
});

// ==========================
// KIRIM ORDER KE WA OWNER
// ==========================
app.post('/send-order', async (req, res) => {
  try {
    const { productName, quantity, totalPrice } = req.body;

    if (!productName) {
      return res.json({ success: false, message: "Data order kosong" });
    }

    const message = `Halo ada pesanan masuk!

Produk: ${productName}
Qty: ${quantity}
Total: Rp${totalPrice}

Balas *TERBAYAR* jika uang sudah diterima.`;

    await axios.post(
      'https://api.fonnte.com/send',
      {
        target: OWNER_NUMBER,
        message: message,
      },
      {
        headers: {
          Authorization: FONNTE_API_KEY,
        },
      }
    );

    // reset status setiap ada order baru
    paymentStatus.latest = "waiting";

    console.log("Order berhasil dikirim ke WhatsApp");

    res.json({ success: true });

  } catch (err) {
    console.log("Error kirim WA:", err.response?.data || err.message);
    res.json({ success: false });
  }
});

// ==========================
// WEBHOOK FONNTE
// ==========================
app.post('/webhook', (req, res) => {
  try {
    const data = req.body;

    console.log("Webhook masuk:", data);

    // ambil isi pesan dari berbagai kemungkinan field fonnte
    const msg =
      data?.message ||
      data?.pesan ||
      data?.text ||
      data?.body ||
      "";

    const lowerMsg = msg.toLowerCase();

    if (lowerMsg.includes("terbayar")) {
      paymentStatus.latest = "paid";
      console.log("STATUS DIUBAH -> PAID");
    }

    res.sendStatus(200);
  } catch (err) {
    console.log("Webhook error:", err.message);
    res.sendStatus(200);
  }
});

// ==========================
// BACKUP ROUTE (jika webhook ke root)
// ==========================
app.post('/', (req, res) => {
  try {
    const data = req.body;

    console.log("Webhook root masuk:", data);

    const msg =
      data?.message ||
      data?.pesan ||
      data?.text ||
      data?.body ||
      "";

    const lowerMsg = msg.toLowerCase();

    if (lowerMsg.includes("terbayar")) {
      paymentStatus.latest = "paid";
      console.log("STATUS DIUBAH ROOT -> PAID");
    }

    res.sendStatus(200);
  } catch (err) {
    res.sendStatus(200);
  }
});

// ==========================
// CEK STATUS PAYMENT (FRONTEND POLLING)
// ==========================
app.get('/check-payment', (req, res) => {
  res.json({
    status: paymentStatus.latest
  });
});

// ==========================
// START SERVER (WAJIB UNTUK HOSTING)
// ==========================
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log('Server jalan di port ' + PORT);
});
