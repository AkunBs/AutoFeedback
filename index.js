import http from "node:http";

const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.BOT_TOKEN || "9247554418:AAHCfPpdfRGx8MX3nUjP-A9ySmhl3s_iUH4";
const CHANNEL_ID = process.env.CHANNEL_ID || "@ZYNHAXX";
const SECRET_KEY = process.env.SECRET_KEY || "RULZZ909_VIP_KEY";

const server = http.createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "POST") {
    res.writeHead(405);
    return res.end(JSON.stringify({ ok: false, error: "Method Not Allowed" }));
  }

  const authHeader = req.headers["x-auth-key"];
  if (authHeader !== SECRET_KEY) {
    res.writeHead(401);
    return res.end(JSON.stringify({ ok: false, error: "Unauthorized" }));
  }

  try {
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    const rawBody = Buffer.concat(chunks);
    const contentType = req.headers["content-type"] || "";

    // 1. Jika mengirim gambar (multipart/form-data)
    if (contentType.includes("multipart/form-data")) {
      const webReq = new Request("http://localhost", {
        method: "POST",
        headers: { "content-type": contentType },
        body: rawBody
      });
      const formData = await webReq.formData();

      const tgForm = new FormData();
      tgForm.append("chat_id", CHANNEL_ID);
      tgForm.append("caption", formData.get("caption") || "");

      const photo = formData.get("photo");
      if (photo) {
        tgForm.append("photo", photo, "wwcd_feedback.png");
        const tgRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
          method: "POST",
          body: tgForm
        });
        const result = await tgRes.json();
        res.writeHead(200);
        return res.end(JSON.stringify(result));
      }
    }

    // 2. Fallback jika mengirim teks (JSON)
    const body = JSON.parse(rawBody.toString("utf-8") || "{}");
    const tgRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CHANNEL_ID,
        text: body.caption || body.text || ""
      })
    });

    const result = await tgRes.json();
    res.writeHead(200);
    return res.end(JSON.stringify(result));

  } catch (err) {
    res.writeHead(500);
    return res.end(JSON.stringify({ ok: false, error: err.message }));
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server berjalan di port ${PORT}`);
});
