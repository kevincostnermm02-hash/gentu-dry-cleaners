
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "../../lib/supabase";

type Order = {
  order_number?: string | null;
  status?: string | null;
  service?: string | null;
  collection_method?: string | null;
  customer_name?: string | null;
  customer_address?: string | null;
  preferred_date?: string | null;
  total_items?: number | null;
  estimated_amount?: number | null;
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

function money(value: number) {
  return `₦${value.toLocaleString("en-NG")}`;
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  async function trackOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!orderNumber.trim()) {
      setNotice("Please enter your order number.");
      return;
    }

    if (!supabase) {
      setNotice("Order tracking is currently unavailable.");
      return;
    }

    setLoading(true);
    setNotice("");
    setOrder(null);

    try {
      const { data, error } = await supabase.rpc("track_order", {
        p_order_number: orderNumber.trim(),
      });

      if (error) {
        setNotice(
          "Unable to track this order. Please check the order number."
        );
        return;
      }

      const result = Array.isArray(data) ? data[0] : data;

      if (!result || typeof result !== "object") {
        setNotice("No order was found. Please check your order number.");
        return;
      }

      setOrder(result as Order);
    } catch {
      setNotice("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const status = order?.status ?? "";
  const currentStep = steps.indexOf(status);
  const address = order?.customer_address;
  const hasAddress =
    typeof address === "string" && address.trim() !== "";

  return (
    <main className="trackingPage">
      <div className="trackingCard">

        <a href="/" className="trackingBack">
          ← Back to Gentu's
        </a>

        <div className="trackingBrand">GENTU'S</div>
        <div className="trackingSubtitle">DRY CLEANERS</div>

        <div className="trackingEyebrow">
          YOUR LAUNDRY, YOUR WAY
        </div>

        <h1>
          Track your <em>order.</em>
        </h1>

        <p className="trackingIntro">
          Enter the order number you received when you placed
          your laundry order to see its latest status.
        </p>

        <form onSubmit={trackOrder} className="trackingForm">

          <label htmlFor="orderNumber">
            Your order number
          </label>

          <input
            id="orderNumber"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Example: GT-12345678"
            autoCapitalize="characters"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Checking order..." : "Track my order →"}
          </button>

        </form>

        {notice && (
          <div className="trackingNotice" role="status">
            {notice}
          </div>
        )}

        {order && (
          <section className="trackingResult">

            <div className="trackingResultTop">
              <div>
                <span className="trackingLabel">
                  ORDER NUMBER
                </span>

                <h2>{order.order_number ?? "Unavailable"}</h2>
              </div>

              <span className="trackingStatus">
                {status}
              </span>
            </div>

            <div className="trackingDivider" />

            <h3>Order progress</h3>

            {status === "Cancelled" ? (
              <p className="trackingNotice">
                This order has been cancelled.
                Please contact our team for assistance.
              </p>
            ) : (
              <div className="trackingTimeline">
                {steps.map((step, index) => {
                  const completed =
                    currentStep >= 0 && index <= currentStep;

                  return (
                    <div className="trackingStep" key={step}>
                      <span
                        className={
                          completed ? "stepDot done" : "stepDot"
                        }
                      >
                        {completed ? "✓" : ""}
                      </span>

                      <span
                        className={
                          completed ? "stepText active" : "stepText"
                        }
                      >
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="trackingDivider" />

            <h3>Order details</h3>

            <div className="trackingDetail">
              <span>Customer</span>
              <strong>{order.customer_name ?? "Not provided"}</strong>
            </div>

            <div className="trackingDetail">
              <span>Service</span>
              <strong>{order.service ?? "Not provided"}</strong>
            </div>

            <div className="trackingDetail">
              <span>Collection</span>
              <strong>
                {order.collection_method ?? "Not provided"}
              </strong>
            </div>

            <div className="trackingDetail">
              <span>Preferred date</span>
              <strong>{order.preferred_date ?? "Not provided"}</strong>
            </div>

            <div className="trackingDetail">
              <span>Total items</span>
              <strong>{order.total_items ?? 0}</strong>
            </div>

            <div className="trackingDetail">
              <span>Estimated amount</span>
              <strong>
                {typeof order.estimated_amount === "number"
                  ? money(order.estimated_amount)
                  : "Not provided"}
              </strong>
            </div>

            {hasAddress && (
              <a
                className="trackingMapLink"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                target="_blank"
                rel="noreferrer"
              >
                View collection address on map ↗
              </a>
            )}

            <p className="trackingHelp">
              Need help? Call{" "}
              <a href="tel:+2348128750911">
                +234 812 875 0911
              </a>.
            </p>

          </section>
        )}

        <footer className="trackingFooter">
          CLEAN CARE. FRESH CONFIDENCE.
          <br />
          Amuloko · Ifedapo · Ibadan
        </footer>

      </div>

      <style jsx>{`
        .trackingPage {
          min-height: 100vh;
          background: #f5f2eb;
          color: #101d35;
          padding: 28px 16px;
          font-family: Arial, sans-serif;
        }

        .trackingCard {
          max-width: 620px;
          margin: 0 auto;
          background: #fff;
          border: 1px solid #e8e0d1;
          border-radius: 18px;
          padding: 28px;
        }

        .trackingBack {
          color: #172944;
          text-decoration: none;
          font-size: 14px;
        }

        .trackingBrand {
          margin-top: 35px;
          font-size: 32px;
          font-weight: 800;
          letter-spacing: 5px;
        }

        .trackingSubtitle {
          color: #bd985c;
          letter-spacing: 5px;
          font-size: 12px;
          font-weight: bold;
          margin-top: 5px;
        }

        .trackingEyebrow {
          color: #bd985c;
          font-size: 11px;
          font-weight: bold;
          letter-spacing: 2px;
          margin-top: 45px;
        }

        h1 {
          font-family: Georgia, serif;
          font-size: clamp(38px, 9vw, 55px);
          font-weight: normal;
          margin: 12px 0;
        }

        h1 em {
          color: #bd985c;
        }

        .trackingIntro {
          color: #667085;
          line-height: 1.7;
          font-size: 15px;
        }

        .trackingForm {
          margin-top: 28px;
          display: grid;
          gap: 12px;
        }

        .trackingForm label {
          font-size: 13px;
          font-weight: bold;
        }

        .trackingForm input {
          width: 100%;
          box-sizing: border-box;
          padding: 16px;
          border: 1px solid #d8d2c7;
          border-radius: 9px;
          font-size: 16px;
          color: #101d35;
          background: white;
        }

        .trackingForm button {
          padding: 17px;
          background: #c5a36a;
          border: 0;
          border-radius: 9px;
          color: #101d35;
          font-weight: bold;
          font-size: 15px;
          cursor: pointer;
        }

        .trackingForm button:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .trackingNotice {
          background: #fff4e2;
          color: #76521d;
          padding: 14px;
          border-radius: 9px;
          margin-top: 18px;
          line-height: 1.5;
        }

        .trackingResult {
          margin-top: 30px;
          padding: 20px;
          background: #faf9f6;
          border: 1px solid #e7dfd0;
          border-radius: 12px;
        }

        .trackingResultTop {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .trackingLabel {
          font-size: 10px;
          color: #8b8b8b;
          letter-spacing: 1px;
        }

        .trackingResult h2 {
          font-size: 19px;
          margin: 7px 0 0;
        }

        .trackingStatus {
          background: #e8dfcb;
          color: #594421;
          padding: 9px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: bold;
        }

        .trackingDivider {
          height: 1px;
          background: #e5dfd4;
          margin: 22px 0;
        }

        .trackingResult h3 {
          font-family: Georgia, serif;
          font-size: 21px;
          font-weight: normal;
        }

        .trackingTimeline {
          margin: 20px 0;
        }

        .trackingStep {
          display: flex;
          align-items: center;
          gap: 13px;
          min-height: 43px;
        }

        .stepDot {
          width: 23px;
          height: 23px;
          border: 1px solid #c8c2b7;
          border-radius: 50%;
          display: grid;
          place-items: center;
          font-size: 13px;
          color: white;
          flex-shrink: 0;
        }

        .stepDot.done {
          background: #17334a;
          border-color: #17334a;
        }

        .stepText {
          color: #999;
          font-size: 14px;
        }

        .stepText.active {
          color: #172944;
          font-weight: bold;
        }

        .trackingDetail {
          display: flex;
          justify-content: space-between;
          gap: 14px;
          padding: 12px 0;
          border-bottom: 1px solid #ece7df;
          font-size: 13px;
        }

        .trackingDetail span {
          color: #777;
        }

        .trackingDetail strong {
          text-align: right;
          overflow-wrap: anywhere;
        }

        .trackingMapLink {
          display: block;
          margin-top: 20px;
          padding: 14px;
          text-align: center;
          border: 1px solid #c5a36a;
          border-radius: 8px;
          color: #172944;
          text-decoration: none;
          font-weight: bold;
        }

        .trackingHelp {
          margin-top: 22px;
          font-size: 13px;
          color: #777;
          line-height: 1.6;
        }

        .trackingHelp a {
          color: #172944;
          font-weight: bold;
        }

        .trackingFooter {
          text-align: center;
          margin-top: 38px;
          color: #b08d53;
          font-size: 10px;
          letter-spacing: 2px;
          line-height: 2;
        }

        @media (max-width: 480px) {
          .trackingCard {
            padding: 21px;
          }

          .trackingDetail {
            font-size: 12px;
          }
        }
      `}</style>
    </main>
  );
}
