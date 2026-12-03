
"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "../lib/supabase";

const items = [
  ["Iro & Buba Ankara", 700],
  ["Iro & Buba Cord", 800],
  ["Round Neck", 500],
  ["White Round Neck or Hoodie", 600],
  ["Shirt", 400],
  ["Jean", 600],
  ["Short J", 500],
  ["Towel", 500],
  ["Bedsheet with Pillowcases", 2000],
  ["Duvet", 3000],
  ["Ladies Gown", 600],
  ["Suit", 2000],
  ["Up and Down Native", 1000],
  ["Up and Down with Starch", 1300],
  ["Jacket", 1000],
  ["Complete Agbada", 1700],
  ["Complete Agbada with Starch", 2000],
  ["Cap or Head Warm", 500],
] as const;

const money = (value: number) =>
  `₦${value.toLocaleString("en-NG")}`;

const photos = {
  hero: "https://images.unsplash.com/photo-1604335399105-a0c585fd81a1?auto=format&fit=crop&w=1800&q=85",
  washing: "https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?auto=format&fit=crop&w=900&q=85",
  shirts: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85",
  towels: "https://images.unsplash.com/photo-1600369671236-e74521d4b6ad?auto=format&fit=crop&w=900&q=85",
  garments: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1400&q=85",
};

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
  const [submittedOrder, setSubmittedOrder] = useState("");

  const total = counts.reduce((a, b) => a + b, 0);

  const amount = useMemo(
    () =>
      counts.reduce(
        (sum, quantity, index) =>
          sum + quantity * items[index][1],
        0
      ),
    [counts]
  );

  function update(key: string, value: string) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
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
    setSubmittedOrder("");

    const orderNumber = `GT-${Date.now().toString().slice(-8)}`;

    const selected = items
      .map(([name], index) => ({
        name,
        quantity: counts[index],
      }))
      .filter((item) => item.quantity > 0);

    try {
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

      if (error) {
        setNotice("Could not save your order: " + error.message);
        return;
      }

      const lines = selected
        .map((item) => `${item.name}: ${item.quantity}`)
        .join("\n");

      const message = [
        "Hello Gentu's Dry Cleaners, I submitted an order.",
        `Order number: ${orderNumber}`,
        `Name: ${form.name}`,
        `Phone: ${form.phone}`,
        `Address: ${form.address}`,
        `Service: ${form.service}`,
        `Collection: ${form.collection}`,
        `Preferred date: ${form.date || "Not specified"}`,
        `Clothes (${total} items):`,
        lines,
        `Estimated amount: ${money(amount)}`,
        `Notes: ${form.notes || "None"}`,
        "Pickup and delivery charges are not included.",
      ].join("\n");

      setSubmittedOrder(orderNumber);

      setNotice(
        `Thank you! Order ${orderNumber} has been saved successfully.`
      );

      const whatsappNumber =
        process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";

      if (whatsappNumber) {
        const cleanNumber = whatsappNumber.replace(/[^\d]/g, "");

        window.open(
          `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`,
          "_blank"
        );
      }

      setCounts(items.map(() => 0));

      setForm({
        name: "",
        phone: "",
        address: "",
        service: "Wash & Iron",
        collection: "Pickup",
        date: "",
        notes: "",
      });
    } catch {
      setNotice(
        "Something went wrong while submitting your order. Please try again."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="luxurySite">

      <div className="announcement">
        PREMIUM LAUNDRY CARE · AMULOKO, IBADAN
      </div>

      <header className="luxuryNav">
        <a className="luxuryLogo" href="#">
          GENTU'S
          <span>DRY CLEANERS</span>
        </a>

        <nav>
          <a href="#services">Our services</a>
          <a href="#prices">Price list</a>
          <a href="#order">Place an order</a>
          <a href="/track">Track order</a>
          <a href="#contact">Contact</a>
        </nav>

        <a className="goldButton navBook" href="#order">
          Book a service <span>↗</span>
        </a>
      </header>

      <main>

        {/* HERO */}

        <section
          className="luxuryHero"
          style={{
            backgroundImage: `linear-gradient(90deg, rgba(9,20,38,.96) 0%, rgba(9,20,38,.82) 48%, rgba(9,20,38,.28) 100%), url("${photos.hero}")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="heroContent">

            <div className="goldEyebrow">
              THE GENTU'S STANDARD OF CARE
            </div>

            <h1>
              Every fabric
              <br />
              deserves <em>the best.</em>
            </h1>

            <p>
              Thoughtful laundry care, beautifully finished.
              From everyday essentials to your finest garments,
              we help you look sharp and live fresh.
            </p>

            <div className="heroButtons">
              <a href="#order" className="goldButton">
                Book your laundry <span>↗</span>
              </a>

              <a href="/track" className="outlineButton">
                Track my order →
              </a>

              <a href="#services" className="outlineButton">
                Discover our services
              </a>
            </div>

            <div className="heroFootnote">
              <span>✦</span> CLEAN CARE. FRESH CONFIDENCE.
            </div>
          </div>

          <div className="heroSideNote">
            <span>01 — 04</span>
            <span>CARE · QUALITY · CONFIDENCE</span>
          </div>
        </section>

        {/* TRUST */}

        <section className="trustStrip">
          <div><span>✦</span> Care for every fabric</div>
          <div><span>✦</span> Clear, upfront pricing</div>
          <div><span>✦</span> Convenient ordering</div>
          <div><span>✦</span> Personal attention</div>
        </section>

        {/* SERVICES */}

        <section className="luxurySection" id="services">

          <div className="sectionHeading">
            <div className="goldEyebrow">
              THE ART OF FRESH
            </div>

            <h2>
              Care that makes
              <br />
              <em>a difference.</em>
            </h2>

            <p>
              Your clothes deserve more than a wash.
              They deserve attention, care and a beautiful finish.
            </p>
          </div>

          <div className="serviceGrid">

            <article className="serviceCard">
              <div className="serviceImage">
                <img src={photos.shirts} alt="Freshly pressed clothing" />
              </div>

              <span className="serviceNumber">01</span>
              <div className="serviceIcon">✧</div>

              <h3>Wash & Iron</h3>

              <p>
                Freshly washed clothing, carefully dried
                and neatly pressed.
              </p>

              <a href="#order">Book this service ↗</a>
            </article>

            <article className="serviceCard">
              <div className="serviceImage">
                <img src={photos.garments} alt="Carefully arranged garments" />
              </div>

              <span className="serviceNumber">02</span>
              <div className="serviceIcon">◇</div>

              <h3>Dry Cleaning</h3>

              <p>
                Special attention for suits, dresses
                and delicate garments.
              </p>

              <a href="#order">Book this service ↗</a>
            </article>

            <article className="serviceCard">
              <div className="serviceImage">
                <img src={photos.towels} alt="Clean folded laundry" />
              </div>

              <span className="serviceNumber">03</span>
              <div className="serviceIcon">✦</div>

              <h3>Wash, Dry & Fold</h3>

              <p>
                Everyday laundry returned fresh,
                folded and ready to wear.
              </p>

              <a href="#order">Book this service ↗</a>
            </article>

          </div>
        </section>

        {/* PHOTOGRAPHY BANNER */}

        <section className="luxurySection">
          <div className="luxuryOrder">

            <div className="heroImage">
              <img
                src={photos.washing}
                alt="Professional laundry care"
              />
            </div>

            <div className="sectionHeading">
              <div className="goldEyebrow">
                CARE IN EVERY DETAIL
              </div>

              <h2>
                Freshness you
                <br />
                can <em>feel.</em>
              </h2>

              <p>
                From everyday clothing to special garments,
                we give your laundry thoughtful attention
                from start to finish.
              </p>

              <a className="goldButton" href="#order">
                Let us care for your clothes ↗
              </a>
            </div>

          </div>
        </section>

        {/* PRICE LIST */}

        <section className="priceBand" id="prices">

          <div>
            <div className="goldEyebrow">
              HONEST PRICING
            </div>

            <h2>
              Beautiful care.
              <br />
              <em>Clear prices.</em>
            </h2>

            <p>
              Explore our current laundry price list
              before placing your order.
            </p>

            <a className="goldButton" href="#order">
              Start an order ↗
            </a>
          </div>

          <div className="priceList">
            {items.map(([name, price]) => (
              <div className="priceRow" key={name}>
                <span>{name}</span>
                <strong>{money(price)}</strong>
              </div>
            ))}
          </div>

        </section>

        {/* ORDER FORM */}

        <section className="luxurySection orderSection" id="order">

          <div className="sectionHeading">
            <div className="goldEyebrow">
              A FEW SIMPLE STEPS
            </div>

            <h2>
              Your laundry,
              <br />
              <em>beautifully handled.</em>
            </h2>

            <p>
              Select your garments, tell us how to reach you
              and submit your order.
            </p>
          </div>

          <form onSubmit={submit} className="luxuryOrder">

            <div className="orderPanel">

              <div className="panelHeading">
                <span>01</span>
                <div>
                  <h3>Select your garments</h3>
                  <p>Choose the quantity of each item.</p>
                </div>
              </div>

              <div className="garmentList">

                {items.map(([name, price], index) => (
                  <div className="garmentRow" key={name}>

                    <div>
                      <strong>{name}</strong>
                      <small>{money(price)} / item</small>
                    </div>

                    <div className="quantityControl">

                      <button
                        type="button"
                        aria-label={`Remove one ${name}`}
                        onClick={() =>
                          setCounts((previous) =>
                            previous.map((value, i) =>
                              i === index
                                ? Math.max(0, value - 1)
                                : value
                            )
                          )
                        }
                      >
                        −
                      </button>

                      <strong>{counts[index]}</strong>

                      <button
                        type="button"
                        aria-label={`Add one ${name}`}
                        onClick={() =>
                          setCounts((previous) =>
                            previous.map((value, i) =>
                              i === index ? value + 1 : value
                            )
                          )
                        }
                      >
                        +
                      </button>

                    </div>
                  </div>
                ))}

              </div>

              <div className="selectionSummary">
                <span>{total} garments selected</span>
                <strong>{money(amount)}</strong>
              </div>

            </div>

            <aside className="orderPanel detailsPanel">

              <div className="panelHeading">
                <span>02</span>
                <div>
                  <h3>Your details</h3>
                  <p>How can we get in touch with you?</p>
                </div>
              </div>

              <label className="luxuryField">
                <span>Full name *</span>
                <input
                  required
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Enter your full name"
                />
              </label>

              <label className="luxuryField">
                <span>Phone number *</span>
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder="+234..."
                />
              </label>

              <label className="luxuryField">
                <span>Address</span>
                <input
                  value={form.address}
                  onChange={(e) => update("address", e.target.value)}
                  placeholder="Your address"
                />
              </label>

              <label className="luxuryField">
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

              <label className="luxuryField">
                <span>Collection method</span>
                <select
                  value={form.collection}
                  onChange={(e) => update("collection", e.target.value)}
                >
                  <option>Pickup</option>
                  <option>Drop-off</option>
                  <option>Delivery</option>
                </select>
              </label>

              <label className="luxuryField">
                <span>Preferred date</span>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => update("date", e.target.value)}
                />
              </label>

              <label className="luxuryField">
                <span>Special instructions</span>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                  placeholder="Tell us about stains or delicate fabrics..."
                />
              </label>

              <div className="checkoutBox">

                <div>
                  <span>Total garments</span>
                  <strong>{total}</strong>
                </div>

                <div className="checkoutTotal">
                  <span>Estimated total</span>
                  <strong>{money(amount)}</strong>
                </div>

                <button
                  className="goldButton checkoutButton"
                  type="submit"
                  disabled={sending || !supabase}
                >
                  {sending ? "Submitting order..." : "Submit laundry order ↗"}
                </button>

                <small>
                  Pickup and delivery charges are not included.
                  Final amount may be confirmed by our team.
                </small>

                {notice && (
                  <p className="orderNotice" role="status">
                    {notice}
                  </p>
                )}

                {submittedOrder && (
                  <div className="trackingSuccess">
                    <p>Your order has been received successfully.</p>

                    <strong className="trackingOrderNumber">
                      {submittedOrder}
                    </strong>

                    <a
                      className="goldButton trackingButton"
                      href={`/track?order=${encodeURIComponent(submittedOrder)}`}
                    >
                      Track your order →
                    </a>

                    <small>
                      Save your order number. You can use it to check
                      your laundry progress anytime.
                    </small>
                  </div>
                )}

              </div>
            </aside>

          </form>
        </section>

        {/* CONTACT */}

        <section className="contactBanner" id="contact">

          <div className="goldEyebrow">
            PERSONAL SERVICE, EVERY TIME
          </div>

          <h2>
            Ready for a fresher
            <br />
            <em>kind of care?</em>
          </h2>

          <p>
            Speak with our team about your laundry,
            prices and collection arrangements.
          </p>

          <a className="goldButton" href="tel:+2348128750911">
            Call +234 812 875 0911 ↗
          </a>

          <div className="contactLocation">
            AMULOKO · IFEDAPO · IBADAN AND ENVIRONS
          </div>

        </section>

      </main>

      {/* FOOTER */}

      <footer className="luxuryFooter">

        <a className="luxuryLogo" href="#">
          GENTU'S
          <span>DRY CLEANERS</span>
        </a>

        <p>Clean care. Fresh confidence.</p>

        <a href="/track">Track your order →</a>

        <small>
          © {new Date().getFullYear()} Gentu's Dry Cleaners.
          All rights reserved.
        </small>

      </footer>

    </div>
  );
}
