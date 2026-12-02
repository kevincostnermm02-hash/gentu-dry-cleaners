
"use client";

import { useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

const items = [
  ["Shirts", 500],
  ["T-shirts", 400],
  ["Trousers", 700],
  ["Jeans", 800],
  ["Dresses", 1000],
  ["Suits", 2000],
  ["Native wear", 1200],
  ["Bedsheets", 1500],
  ["Towels", 500],
  ["Jackets", 1500],
] as const;

export default function Home() {
  const [counts, setCounts] = useState<number[]>(
    items.map(() => 0)
  );

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    service: "Wash & Iron",
    collection: "Pickup",
    date: "",
    notes: "",
  });

  const [notice, setNotice] = useState("");
  const [sending, setSending] = useState(false);

  const total = counts.reduce((a, b) => a + b, 0);

  const amount = useMemo(
    () => counts.reduce((a, b, i) => a + b * items[i][1], 0),
    [counts]
  );

  function update(k: string, v: string) {
    setForm((p) => ({ ...p, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    if (!total) {
      setNotice("Please select at least one clothing item.");
      return;
    }

    if (!supabase) {
      setNotice(
        "Online ordering is not configured. Please call Gentu's Dry Cleaners."
      );
      return;
    }

    setSending(true);
    setNotice("");

    const orderNumber = `GT-${Date.now().toString().slice(-8)}`;

    const selected = items
      .map(([name], i) => ({
        name,
        quantity: counts[i],
      }))
      .filter((x) => x.quantity > 0);

    const { error } = await supabase.from("orders").insert({
      order_number: orderNumber,
      customer_name: form.name,
      customer_phone: form.phone,
      customer_address: form.address,
      service: form.service,
      collection_method: form.collection,
      preferred_date: form.date || null,
      special_instructions: form.notes,
      items: selected,
      total_items: total,
      estimated_amount: amount,
      status: "New",
    });

    setSending(false);

    if (error) {
      setNotice("Could not save your order: " + error.message);
      return;
    }

    // Correct WhatsApp formatting: actual line breaks
    const clothesList = selected
      .map((x) => `${x.name}: ${x.quantity}`)
      .join("\n");

    const message = [
      "Hello Gentu's Dry Cleaners!",
      "",
      `I have submitted order ${orderNumber}.`,
      "",
      "CUSTOMER DETAILS",
      `Name: ${form.name}`,
      `Phone: ${form.phone}`,
      `Address: ${form.address}`,
      "",
      "ORDER DETAILS",
      `Service: ${form.service}`,
      `Collection: ${form.collection}`,
      `Preferred date: ${form.date || "Not specified"}`,
      "",
      `CLOTHES (${total} items)`,
      clothesList,
      "",
      `Estimated amount: ₦${amount.toLocaleString("en-NG")}`,
      `Special instructions: ${form.notes || "None"}`,
      "",
      "Thank you!",
      "Gentu's Dry Cleaners",
    ].join("\n");

    setNotice(
      `Thank you! Order ${orderNumber} has been saved successfully.`
    );

    // Use the WhatsApp number configured in Vercel
    const number =
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";

    if (number) {
      const cleanNumber = number.replace(/\D/g, "");

      const whatsappUrl =
        `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;

      window.open(whatsappUrl, "_blank");
    }
  }

  return (
    <>
      <header className="wrap nav">
        <a className="logo" href="#">
          GENTU'S
        </a>

        <nav className="navlinks">
          <a href="#services">Services</a>
          <a href="#order">Place an order</a>
          <a href="#contact">Contact</a>
        </nav>

        <a className="btn" href="#order">
          Book laundry
        </a>
      </header>

      <main>
        <section className="hero">
          <div className="wrap">
            <div className="eyebrow">
              Gentu's Dry Cleaners · Premium laundry & dry cleaning
            </div>

            <h1>
              LOOK SHARP.
              <br />
              LIVE FRESH.
            </h1>

            <p>
              Premium dry cleaning and care for your finest clothes.
              Tell us what you’re bringing, choose your quantities
              and send your order in minutes.
            </p>

            <div className="heroActions">
              <a className="btn light" href="#order">
                Place an order ↗
              </a>

              <a
                className="btn"
                style={{ border: "1px solid #555" }}
                href="#contact"
              >
                Contact us
              </a>
            </div>
          </div>
        </section>

        <section className="section wrap" id="services">
          <div className="eyebrow">What we do</div>

          <h2>Care for every fabric.</h2>

          <p className="muted">
            Choose the service that suits your clothes.
          </p>

          <div className="cards">
            <article className="card">
              <div style={{ fontSize: 26 }}>✦</div>
              <h3>Wash & Iron</h3>
              <p className="muted">
                Everyday clothing washed, dried and neatly pressed.
              </p>
            </article>

            <article className="card">
              <div style={{ fontSize: 26 }}>◈</div>
              <h3>Dry Cleaning</h3>
              <p className="muted">
                Special care for suits, dresses and delicate garments.
              </p>
            </article>

            <article className="card">
              <div style={{ fontSize: 26 }}>⌂</div>
              <h3>Pickup & Delivery</h3>
              <p className="muted">
                Arrange a convenient collection or drop off your clothes.
              </p>
            </article>
          </div>
        </section>

        <section className="section wrap" id="order">
          <div className="eyebrow">Online booking</div>

          <h2>Place your laundry order.</h2>

          <p className="muted">
            Count each type of clothing and enter your contact details.
          </p>

          <form onSubmit={submit} className="order">
            <div className="panel">
              <h3 style={{ marginTop: 0 }}>
                1. Select your clothes
              </h3>

              <p className="muted" style={{ fontSize: 13 }}>
                Choose the quantity for each item.
              </p>

              {items.map(([name, price], i) => (
                <div className="item" key={name}>
                  <div>
                    <b>{name}</b>
                    <small>
                      ₦{price.toLocaleString("en-NG")} / item · indicative price
                    </small>
                  </div>

                  <div className="qty">
                    <button
                      type="button"
                      aria-label={`Remove one ${name}`}
                      onClick={() =>
                        setCounts((p) =>
                          p.map((v, j) =>
                            j === i ? Math.max(0, v - 1) : v
                          )
                        )
                      }
                    >
                      −
                    </button>

                    <strong>{counts[i]}</strong>

                    <button
                      type="button"
                      aria-label={`Add one ${name}`}
                      onClick={() =>
                        setCounts((p) =>
                          p.map((v, j) => (j === i ? v + 1 : v))
                        )
                      }
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="panel">
              <h3 style={{ marginTop: 0 }}>
                2. Your details
              </h3>

              <label className="field">
                <span>Full name *</span>
                <input
                  required
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Your name"
                />
              </label>

              <label className="field">
                <span>Phone number *</span>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder="+234..."
                />
              </label>

              <label className="field">
                <span>Address</span>
                <input
                  value={form.address}
                  onChange={(e) => update("address", e.target.value)}
                  placeholder="Pickup or delivery address"
                />
              </label>

              <label className="field">
                <span>Laundry service</span>
                <select
                  value={form.service}
                  onChange={(e) => update("service", e.target.value)}
                >
                  <option>Wash & Iron</option>
                  <option>Dry Cleaning</option>
                  <option>Wash, Dry & Fold</option>
                  <option>Ironing only</option>
                </select>
              </label>

              <label className="field">
                <span>How will you bring your clothes?</span>
                <select
                  value={form.collection}
                  onChange={(e) => update("collection", e.target.value)}
                >
                  <option>Pickup</option>
                  <option>Drop-off</option>
                  <option>Delivery</option>
                </select>
              </label>

              <label className="field">
                <span>Preferred date</span>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => update("date", e.target.value)}
                />
              </label>

              <label className="field">
                <span>Special instructions</span>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                  placeholder="Any stains, delicate fabrics or other notes?"
                />
              </label>

              <div
                style={{
                  borderTop: "1px solid #eee",
                  paddingTop: 18,
                  marginTop: 18,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 13,
                    color: "#666",
                  }}
                >
                  <span>Total clothes</span>
                  <b>{total} items</b>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    margin: "12px 0 18px",
                  }}
                >
                  <span>Estimated total</span>
                  <span className="total">
                    ₦{amount.toLocaleString("en-NG")}
                  </span>
                </div>

                <button
                  className="btn"
                  type="submit"
                  disabled={sending || !supabase}
                  style={{
                    width: "100%",
                    opacity: sending || !supabase ? 0.6 : 1,
                  }}
                >
                  {sending
                    ? "Submitting order…"
                    : "Submit laundry order ↗"}
                </button>

                <p className="muted" style={{ fontSize: 11 }}>
                  Prices shown are starter estimates and must be
                  confirmed by Gentu's Dry Cleaners.
                </p>

                {notice && (
                  <p
                    role="status"
                    style={{
                      fontSize: 12,
                      background: "#f2f2f0",
                      padding: 12,
                      borderRadius: 5,
                    }}
                  >
                    {notice}
                  </p>
                )}
              </div>
            </aside>
          </form>
        </section>

        <section className="section wrap" id="contact">
          <div
            className="panel"
            style={{
              background: "#111",
              color: "#fff",
              border: 0,
            }}
          >
            <div className="eyebrow">We're here to help</div>

            <h2>Questions about your laundry?</h2>

            <p style={{ color: "#bbb" }}>
              Contact Gentu's Dry Cleaners by phone or WhatsApp
              to ask about services, prices and collection.
            </p>

            <p style={{ fontWeight: 700 }}>
              Call us: +234 812 875 0911 · Serving Amuloko,
              Ifedapo, Ibadan and environs.
            </p>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap">
          <div className="logo">GENTU'S DRY CLEANERS</div>
          <p>Clean care. Fresh confidence.</p>
          <p>
            © {new Date().getFullYear()} Gentu's Dry Cleaners.
            All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
