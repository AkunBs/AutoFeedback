addEventListener("fetch", (event) => {
  event.respondWith(handleRequest(event.request));
});

async function handleRequest(request) {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "Method Not Allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" }
    });
  }

  const BOT_TOKEN = "9247554418:AAHCfPpdfRGx8MX3nUjP-A9ySmhl3s_iUH4";
  const CHANNEL_ID = "@ZYNHAXX";
  const SECRET_KEY = "RULZZ909_VIP_KEY";

  try {
    const authHeader = request.headers.get("X-Auth-Key");
    if (authHeader !== SECRET_KEY) {
      return new Response(JSON.stringify({ ok: false, error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }

    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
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
        return new Response(JSON.stringify(result), {
          headers: { "Content-Type": "application/json" }
        });
      }
    }

    const body = await request.json();
    const tgRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CHANNEL_ID,
        text: body.caption || body.text || ""
      })
    });

    const result = await tgRes.json();
    return new Response(JSON.stringify(result), {
      headers: { "Content-Type": "application/json" }
    });

  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
