import Stripe from "stripe";
import express from "express";
import cors from "cors";

const app = express();
app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  })
);

const stripe = new Stripe(
  "sk_test_51SZwvz0lFnwouU5D6o1iZvDsf4Xrk16vbl80Fgj6fXcHbvIAHpeCb19Vj1AM348nHm8TNShBZ2rqvbuirZwMYI5c00tycaum2u"
);

app.post("/create-checkout-session", async (req, res) => {
  try {
    const newCheckoutSession = await stripe.checkout.sessions.create({
      success_url:
        "http://localhost:3000/success?session_id={CHECKOUT_SESSION_ID}",
      line_items: [
        {
          price: "price_1SZx1S0lFnwouU5DxE7gjmWl",
          quantity: 1,
        },
      ],
      mode: "payment",
    });

    res.status(201).json({ url: newCheckoutSession.url });
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

app.post("/verify-payment", async (req, res) => {
  const { sessionId } = req.body;

  if (!sessionId) {
    return res.status(400).json({ error: "Session ID is required" });
  }
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === "paid") {
      return res.status(200).json({ paid: true, detail: "Payment successful" });
    }

    return res
      .status(200)
      .json({ paid: false, detail: "Payment not successful" });
  } catch (err) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

app.listen(5000, () => {
  console.log("Server is running on port 5000");
});

// on UI give pay button xyz amount then he will call this checkout.session.create API and BE will give the URL to FE and FE will redirect on success page after payment
// then on from that success page take session id send it to verify-payment endpoint and verify it the payment is success or not, and send the response

// new URLSearchParams(location.search).get("session_id");
// ("cs_test_a1xBwgFy6bg9WOSJLOlYQlYFbOliWE3GfCUpEseqzIlgZsmzqdwIrgT8pL");
