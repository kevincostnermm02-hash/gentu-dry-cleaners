
"use client";

import { FormEvent, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Order = {
  order_number: string;
  status: string;
  service: string;
  collection_method: string;
};

const steps = [
  "New",
  "Received",
  "Washing",
  "Ironing",
  "Ready for pickup",
  "Out for delivery",
  "Delivered",
];

const businessLocation = "7.32666,3.99165";

export default function TrackPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function trackOrder(number: string) {
    const cleanNumber = number.trim();

    if (!cleanNumber) {
      setError("Please enter your order number.");
      return;
    }

    if (!supabase) {
      setError("Connection is unavailable. Please try again later.");
      return;
    }

    setLoading(true);
    setError("");
    setOrder(null);

    try {
      const { data, error: trackingError } = await supabase.rpc(
        "track_order",
        { p_order_number: cleanNumber }
      );

      if (trackingError) {
        setError("We could not check your order. Please try again.");
        return;
      }

      const rows = data as Order[] | null;
      const foundOrder = rows?.[0];

      if (!foundOrder) {
        setError("Order not found. Please check your order number.");
        return;
      }

      setOrder(foundOrder);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Automatically load the order number from the tracking URL.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const numberFromUrl = params.get("order");

    if (numberFromUrl) {
      setOrderNumber(numberFromUrl);
      void trackOrder(numberFromUrl);
    }
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void trackOrder(orderNumber);
  }

  const currentStatus = order?.status?.toLowerCase();

  const currentStep = steps.findIndex(
    (step) => step.toLowerCase() === currentStatus
  );

  const isCancelled = currentStatus === "cancelled";

  return (
    <main className="trackingPage">

      {/* HEADER */}

      <header className="topBar">
        <a href="/" className="brand">
          GENTU'S
          <span>DRY CLEANERS</span>
        </a>

        <a href="/" className="backLink">
          ← Home
        </a>
      </header>

      {/* INTRODUCTION */}

      <section className="intro">
        <p className="eyebrow">GENTU'S DRY CLEANERS</p>

        <h1>Track your order.</h1>

        <p>
          Enter your order number to see the latest progress
          of your laundry.
        </p>
      </section>

      {/* ORDER SEARCH */}

      <section className="searchCard">
        <form onSubmit={handleSubmit}>
          <label htmlFor="orderNumber">
            Your order number
          </label>

          <input
            id="orderNumber"
            value={orderNumber}
            onChange={(event) =>
              setOrderNumber(event.target.value)
            }
            placeholder="Example: GT-57385862"
            autoCapitalize="characters"
            autoComplete="off"
          />

          <button type="submit" disabled={loading}>
            {loading
              ? "Checking order..."
              : "Track my order →"}
          </button>
        </form>

        {error && (
          <p className="errorMessage" role="alert">
            {error}
          </p>
        )}
      </section>

      {/* ORDER RESULTS */}

      {order && (
        <section className="resultCard">

          <div className="orderHeading">
            <div>
              <p className="eyebrow">ORDER NUMBER</p>
              <h2>{order.order_number}</h2>
            </div>

            <span className="serviceBadge">
              {order.service}
            </span>
          </div>

          <div className="divider" />

          <h3>Order progress</h3>

          {isCancelled ? (
            <p className="cancelled">
              This order has been cancelled.
            </p>
          ) : currentStep === -1 ? (
            <p className="cancelled">
              Current status: {order.status}
            </p>
          ) : (
            <div className="timeline">
              {steps.map((step, index) => {
                const completed = currentStep >= index;
                const active = currentStep === index;

                return (
                  <div
                    className="timelineItem"
                    key={step}
                  >
                    <div
                      className={`stepIcon ${
                        completed ? "completed" : ""
                      } ${active ? "active" : ""}`}
                    >
                      {completed ? "✓" : ""}
                    </div>

                    <span
                      className={
                        completed
                          ? "stepDone"
                          : "stepPending"
                      }
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="divider" />

          <h3>Order details</h3>

          <div className="detailRow">
            <span>Service</span>
            <strong>{order.service}</strong>
          </div>

          <div className="detailRow">
            <span>Collection method</span>
            <strong>{order.collection_method}</strong>
          </div>

          <p className="privacyNote">
            Your personal details are kept private.
            This page only displays basic order information.
          </p>

        </section>
      )}

      {/* BUSINESS LOCATION */}

      <section className="locationCard">

        <p className="eyebrow">FIND OUR BUSINESS</p>

        <h3>Gentu's Dry Cleaners</h3>

        <p>Ona-Ara, Oyo, Nigeria</p>

        <div className="mapFrame">
          <iframe
            title="Gentu's Dry Cleaners exact location"
            src="https://maps.google.com/maps?q=7.32666,3.99165&z=17&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        <a
          className="mapButton"
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            businessLocation
          )}`}
          target="_blank"
          rel="noreferrer"
        >
          Open location in Google Maps →
        </a>

      </section>

      {/* FOOTER */}

      <footer>
        <p>Clean care. Fresh confidence.</p>

        <a href="https://wa.me/2348128750911">
          Contact Gentu's on WhatsApp
        </a>
      </footer>

      {/* MOBILE-FRIENDLY STYLING */}

      <style jsx>{`
        .trackingPage {
          min-height: 100vh;
          background: #f7f5ef;
          color: #142239;
          padding: 22px 18px 40px;
          font-family: Arial, sans-serif;
        }

        .topBar {
          max-width: 760px;
          margin: 0 auto 48px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .brand {
          font-weight: 800;
          letter-spacing: 3px;
          color: #142239;
          text-decoration: none;
          display: flex;
          flex-direction: column;
        }

        .brand span {
          font-size: 9px;
          letter-spacing: 2px;
          color: #a88750;
          margin-top: 4px;
        }

        .backLink {
          color: #142239;
          text-decoration: none;
        }

        .intro,
        .searchCard,
        .resultCard,
        .locationCard {
          max-width: 680px;
          margin: 0 auto 22px;
        }

        .intro h1 {
          font-family: Georgia, serif;
          font-size: clamp(38px, 8vw, 56px);
          margin: 10px 0;
        }

        .intro > p:last-child {
          color: #777;
          line-height: 1.6;
        }

        .eyebrow {
          color: #a88750;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .searchCard,
        .resultCard,
        .locationCard {
          background: white;
          border: 1px solid #e5dfd2;
          border-radius: 20px;
          padding: 24px;
          box-sizing: border-box;
        }

        label {
          display: block;
          font-size: 13px;
          font-weight: 700;
          margin-bottom: 10px;
        }

        input {
          width: 100%;
          box-sizing: border-box;
          padding: 17px;
          border: 1px solid #ddd6c8;
          border-radius: 10px;
          font-size: 16px;
          color: #142239;
          background: #fff;
        }

        button,
        .mapButton {
          display: block;
          width: 100%;
          box-sizing: border-box;
          margin-top: 14px;
          padding: 17px;
          border: 0;
          border-radius: 10px;
          background: #c9a66b;
          color: #142239;
          font-size: 16px;
          font-weight: 700;
          text-align: center;
          text-decoration: none;
          cursor: pointer;
        }

        button:disabled {
          opacity: 0.65;
        }

        .errorMessage,
        .cancelled {
          color: #b42318;
          font-weight: 600;
          line-height: 1.5;
        }

        .orderHeading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .orderHeading h2 {
          font-size: 25px;
          overflow-wrap: anywhere;
        }

        .serviceBadge {
          background: #eee5d2;
          color: #624d2d;
          border-radius: 30px;
          padding: 12px 16px;
          font-weight: 700;
        }

        .divider {
          height: 1px;
          background: #e7e0d4;
          margin: 26px 0;
        }

        h3 {
          font-family: Georgia, serif;
          font-size: 27px;
          font-weight: 400;
          margin: 12px 0 28px;
        }

        .timeline {
          display: grid;
          gap: 22px;
        }

        .timelineItem {
          display: flex;
          align-items: center;
          gap: 15px;
          font-size: 17px;
          font-weight: 700;
        }

        .stepIcon {
          width: 34px;
          height: 34px;
          border: 2px solid #d1cbc0;
          border-radius: 50%;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          color: white;
        }

        .stepIcon.completed {
          background: #1b354a;
          border-color: #1b354a;
        }

        .stepIcon.active {
          outline: 3px solid #e8d7b7;
        }

        .stepPending {
          color: #999;
          font-weight: 400;
        }

        .stepDone {
          color: #142239;
        }

        .detailRow {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          padding: 17px 0;
          border-bottom: 1px solid #eee8dd;
          font-size: 14px;
        }

        .detailRow span {
          color: #777;
        }

        .detailRow strong {
          text-align: right;
        }

        .privacyNote {
          color: #888;
          font-size: 12px;
          line-height: 1.6;
          margin-top: 20px;
        }

        .locationCard > p:not(.eyebrow) {
          color: #777;
        }

        .mapFrame {
          height: 240px;
          overflow: hidden;
          border-radius: 12px;
          margin-top: 18px;
          background: #eee;
        }

        .mapFrame iframe {
          width: 100%;
          height: 100%;
          border: 0;
        }

        footer {
          text-align: center;
          padding: 25px 10px;
          color: #777;
          font-size: 13px;
        }

        footer a {
          color: #142239;
          font-weight: 700;
        }

        @media (max-width: 420px) {
          .searchCard,
          .resultCard,
          .locationCard {
            padding: 19px;
          }

          .detailRow {
            font-size: 13px;
          }

          .orderHeading h2 {
            font-size: 22px;
          }
        }
      `}</style>
    </main>
  );
}
