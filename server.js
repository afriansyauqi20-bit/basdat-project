const express = require("express");
const { connectDB } = require("./db");

const app = express();
const PORT = 3000;

app.use(express.json());

const COLLECTIONS = [
  "pelanggan",
  "karyawan",
  "pemasok",
  "kurir",
  "studio_musik",
  "alat_musik",
  "transaksi_penyewaan",
  "transaksi_penjualan",
  "detail_penjualan",
  "pasokan",
  "detail_pasokan",
  "pembayaran_penyewaan",
  "pembayaran_penjualan"
];

app.get("/", (req, res) => {
  res.json({
    status: "OK",
    database: "usahastudiomusic",
    endpoints: COLLECTIONS.map((nama) => `GET /${nama}`)
  });
});

for (const namaKoleksi of COLLECTIONS) {
  app.get(`/${namaKoleksi}`, async (req, res) => {
    const { client, db } = await connectDB();
    try {
      const data = await db.collection(namaKoleksi).find().toArray();
      res.json({
        koleksi: namaKoleksi,
        total: data.length,
        data
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    } finally {
      await client.close();
    }
  });
}

app.get("/studio-musik/sort", async (req, res) => {
  const { client, db } = await connectDB();
  try {
    const arah = req.query.dir === "desc" ? -1 : 1;
    const data = await db
      .collection("studio_musik")
      .find()
      .sort({ harga_sewa: arah })
      .toArray();
    res.json({ total: data.length, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.close();
  }
});

app.patch("/transaksi-penyewaan/:id/push-alat", async (req, res) => {
  const { client, db } = await connectDB();
  try {
    const id = req.params.id;
    const itemBaru = req.body.alat_tambahan || "Stand Mic";

    const col = db.collection("transaksi_penyewaan");
    await col.updateOne(
      { id_transaksi_penyewaan: id },
      { $push: { alat_tambahan: itemBaru } }
    );

    const updated = await col.findOne({ id_transaksi_penyewaan: id });
    res.json({ pesan: "Berhasil $push ke alat_tambahan", data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.close();
  }
});

app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});