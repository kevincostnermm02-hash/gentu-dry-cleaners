
"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent, CSSProperties } from "react";
import { supabase } from "../../lib/supabase";

type PaymentStatus = "Unpaid" | "Partially Paid" | "Paid";

type Order = {
  id: string;
  order_number: string;
  created_at: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string | null;
  service: string;
  collection_method: string;
  preferred_date: string | null;
  special_instructions: string | null;
  items: { name: string; quantity: number }[];
  total_items: number;
  estimated_amount: number;
  status: string;
  payment_status: PaymentStatus;
  amount_paid: number;
};

const statuses = [
  "New",
  "Received",
  "Washing",
  "Ironing",
  "Ready for pickup",
  "Out for delivery",
  "Delivered",
  "Cancelled",
];

const money = (amount: number) =>
  `₦${Number(amount || 0).toLocaleString("en-NG")}`;

const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[char];
  });

export default function AdminPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [user, setUser] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [savingPayment, setSavingPayment] = useState<string | null>(null);

  const inputStyle: CSSProperties = {
    width: "100%",
    padding: 13,
    border: "1px solid #d8dfeb",
    borderRadius: 7,
    background: "white",
    marginTop: 6,
    color: "#17243b",
    boxSizing: "border-box",
  };

  const cardStyle: CSSProperties = {
    background: "white",
    border: "1px solid #e0e6f0",
    borderRadius: 12,
    padding: 18,
    marginBottom: 15,
  };

  const buttonStyle: CSSProperties = {
    background: "#1749a4",
    color: "white",
    border: 0,
    borderRadius: 7,
    padding: "12px 18px",
    cursor: "pointer",
    fontWeight: 700,
  };

  async function loadOrders() {
    if (!supabase) {
      setMessage("Supabase connection is unavailable.");
      return;
    }

    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    setOrders((data || []).map((order: any) => ({
      ...order,
      payment_status: order.payment_status || "Unpaid",
      amount_paid: Number(order.amount_paid || 0),
    })) as Order[]);

    setMessage("");
  }

  useEffect(() => {
    if (!supabase) {
      setMessage("Supabase environment variables are missing.");
      return;
    }

    const client = supabase as NonNullable<typeof supabase>;
    let active = true;

    async function checkSession() {
      const { data, error } = await client.auth.getSession();

      if (!active) return;

      if (error) {
        setMessage(error.message);
        return;
      }

      if (data.session) {
        setUser(data.session.user.email || "Admin");
        await loadOrders();
      }
    }

    checkSession();

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      setUser(session?.user.email || null);

      if (session) {
        loadOrders();
      } else {
        setOrders([]);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!supabase) {
      setMessage("Supabase connection is unavailable.");
      return;
    }

    setBusy(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setBusy(false);

    if (error) setMessage(error.message);
  }

  async function forgotPassword() {
    if (!supabase) {
      setMessage("Supabase connection is unavailable.");
      return;
    }

    if (!email.trim()) {
      setMessage("Enter your admin email first.");
      return;
    }

    setBusy(true);
    setMessage("");

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      }
    );

    setBusy(false);

    setMessage(
      error
        ? error.message
        : "Password recovery email sent. Check your inbox and spam folder."
    );
  }

  async function logout() {
    if (!supabase) return;

    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
    } else {
      setUser(null);
      setOrders([]);
    }
  }

  async function updateStatus(id: string, status: string) {
    if (!supabase) return;

    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", id);

    if (error) {
      setMessage(error.message);
    } else {
      await loadOrders();
    }
  }

  async function savePayment(order: Order) {
    if (!supabase) return;

    const amount = Number(order.amount_paid || 0);
    const total = Number(order.estimated_amount || 0);

    if (!Number.isFinite(amount) || amount < 0) {
      setMessage("Enter a valid payment amount.");
      return;
    }

    if (amount > total) {
      setMessage("Amount paid cannot exceed the order total.");
      return;
    }

    const paymentStatus: PaymentStatus =
      amount === 0
        ? "Unpaid"
        : amount >= total
          ? "Paid"
          : "Partially Paid";

    setSavingPayment(order.id);
    setMessage("");

    const { error } = await supabase
      .from("orders")
      .update({
        amount_paid: amount,
        payment_status: paymentStatus,
      })
      .eq("id", order.id);

    setSavingPayment(null);

    if (error) {
      setMessage(error.message);
      return;
    }

    setOrders((current) =>
      current.map((item) =>
        item.id === order.id
          ? {
              ...item,
              amount_paid: amount,
              payment_status: paymentStatus,
            }
          : item
      )
    );

    setMessage("Payment record saved successfully.");
  }

  async function deleteOrder(id: string) {
    if (!supabase) return;

    if (!window.confirm("Delete this order permanently?")) return;

    const { error } = await supabase
      .from("orders")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
    } else {
      await loadOrders();
    }
  }

  function updateLocalPayment(id: string, amount: number) {
    setOrders((current) =>
      current.map((order) =>
        order.id === id
          ? { ...order, amount_paid: amount }
          : order
      )
    );
  }

  function generateReceipt(order: Order) {
    const total = Number(order.estimated_amount || 0);
    const paid = Number(order.amount_paid || 0);
    const balance = Math.max(0, total - paid);

    const itemRows = (order.items || [])
      .map(
        (item) => `
          <tr>
            <td>${escapeHtml(item.name)}</td>
            <td>${escapeHtml(item.quantity)}</td>
          </tr>
        `
      )
      .join("");

    const receiptWindow = window.open("", "_blank");

    if (!receiptWindow) {
      setMessage("Please allow pop-ups to generate the receipt.");
      return;
    }

    receiptWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Gentu Receipt ${escapeHtml(order.order_number)}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body {
            font-family: Arial, sans-serif;
            color: #17243b;
            padding: 25px;
            max-width: 650px;
            margin: auto;
          }
          .header {
            background: #1749a4;
            color: white;
            padding: 24px;
            border-radius: 10px;
          }
          h1 { margin: 0 0 8px; }
          .muted { color: #667085; }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }
          th, td {
            padding: 12px 8px;
            border-bottom: 1px solid #ddd;
            text-align: left;
          }
          .totals {
            margin-top: 25px;
            line-height: 2;
          }
          .grand {
            font-size: 22px;
            font-weight: bold;
          }
          .footer {
            margin-top: 35px;
            text-align: center;
            color: #667085;
          }
          .print {
            background: #1749a4;
            color: white;
            padding: 13px 20px;
            border: 0;
            border-radius: 7px;
            margin-top: 25px;
            font-size: 16px;
          }
          @media print {
            .print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>GENTU'S DRY CLEANERS</h1>
          <p>Clean care. Fresh confidence.</p>
          <p>Amuloko, Ifedapo, Ibadan</p>
        </div>

        <h2>ORDER RECEIPT</h2>
        <p><b>Receipt / Order number:</b> ${escapeHtml(order.order_number)}</p>
        <p><b>Date:</b> ${escapeHtml(new Date(order.created_at).toLocaleString())}</p>

        <hr>

        <h3>Customer details</h3>
        <p><b>Name:</b> ${escapeHtml(order.customer_name)}</p>
        <p><b>Phone:</b> ${escapeHtml(order.customer_phone)}</p>
        <p><b>Address:</b> ${escapeHtml(order.customer_address || "Not provided")}</p>

        <h3>Order details</h3>
        <p><b>Service:</b> ${escapeHtml(order.service)}</p>
        <p><b>Collection:</b> ${escapeHtml(order.collection_method)}</p>
        <p><b>Order status:</b> ${escapeHtml(order.status)}</p>

        <table>
          <thead>
            <tr><th>Clothing item</th><th>Quantity</th></tr>
          </thead>
          <tbody>${itemRows}</tbody>
        </table>

        <div class="totals">
          <div>Total amount: <b>${money(total)}</b></div>
          <div>Amount paid: <b>${money(paid)}</b></div>
          <div>Outstanding balance: <b>${money(balance)}</b></div>
          <div>Payment status: <b>${escapeHtml(order.payment_status)}</b></div>
          <div class="grand">TOTAL: ${money(total)}</div>
        </div>

        <div class="footer">
          <p>Thank you for choosing Gentu's Dry Cleaners.</p>
          <p>Look sharp. Live fresh.</p>
        </div>

        <button class="print" onclick="window.print()">Print / Save as PDF</button>
      </body>
      </html>
    `);

    receiptWindow.document.close();
  }

  function sendReceiptWhatsApp(order: Order) {
    const total = Number(order.estimated_amount || 0);
    const paid = Number(order.amount_paid || 0);
    const balance = Math.max(0, total - paid);

    const items = (order.items || [])
      .map((item) => `${item.name} x ${item.quantity}`)
      .join(", ");

    const receiptMessage = [
      "GENTU'S DRY CLEANERS",
      "Clean care. Fresh confidence.",
      "",
      "YOUR ORDER RECEIPT",
      `Order number: ${order.order_number}`,
      `Customer: ${order.customer_name}`,
      `Service: ${order.service}`,
      `Collection: ${order.collection_method}`,
      `Items: ${items}`,
      "",
      `Total amount: ${money(total)}`,
      `Amount paid: ${money(paid)}`,
      `Outstanding balance: ${money(balance)}`,
      `Payment status: ${order.payment_status}`,
      `Order status: ${order.status}`,
      "",
      "Thank you for choosing Gentu's Dry Cleaners.",
      "Look sharp. Live fresh.",
    ].join("\n");

    const phone = (order.customer_phone || "").replace(/\D/g, "");

    if (!phone) {
      setMessage("This customer does not have a valid phone number.");
      return;
    }

    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(receiptMessage)}`,
      "_blank"
    );
  }

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    const phoneQuery = query.replace(/\D/g, "");

    return orders.filter((order) => {
      const matchesStatus =
        filter === "All" || order.status === filter;

      const name = (order.customer_name || "").toLowerCase();
      const orderNumber = (order.order_number || "").toLowerCase();
      const phone = (order.customer_phone || "").toLowerCase();
      const phoneDigits = phone.replace(/\D/g, "");

      const matchesSearch =
        !query ||
        name.includes(query) ||
        orderNumber.includes(query) ||
        phone.includes(query) ||
        (phoneQuery.length > 0 &&
          phoneDigits.includes(phoneQuery));

      return matchesStatus && matchesSearch;
    });
  }, [orders, filter, search]);

  const totalValue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce(
      (sum, order) => sum + Number(order.estimated_amount || 0),
      0
    );

  if (!user) {
    return (
      <main
        style={{
          minHeight: "100vh",
          background: "#f4f7fc",
          padding: 22,
          color: "#17243b",
        }}
      >
        <div style={{ maxWidth: 480, margin: "45px auto" }}>
          <a
            href="/"
            style={{
              color: "#1749a4",
              fontWeight: 900,
              textDecoration: "none",
            }}
          >
            GENTU'S DRY CLEANERS
          </a>

          <section style={{ marginTop: 45 }}>
            <p style={{ color: "#1749a4", fontWeight: 800 }}>
              SECURE BUSINESS MANAGEMENT
            </p>

            <h1 style={{ fontSize: 36, marginBottom: 8 }}>
              Admin sign in
            </h1>

            <p style={{ color: "#667085" }}>
              Sign in with your authorized admin account.
            </p>
          </section>

          <form
            onSubmit={login}
            style={{ ...cardStyle, padding: 24, marginTop: 25 }}
          >
            <label>
              <b>Admin email</b>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
              />
            </label>

            <label style={{ display: "block", marginTop: 20 }}>
              <b>Password</b>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={inputStyle}
              />
            </label>

            <button
              type="submit"
              disabled={busy || !supabase}
              style={{
                ...buttonStyle,
                width: "100%",
                marginTop: 22,
                opacity: busy ? 0.6 : 1,
              }}
            >
              {busy ? "Signing in..." : "Sign in"}
            </button>

            <button
              type="button"
              onClick={forgotPassword}
              disabled={busy || !supabase}
              style={{
                width: "100%",
                marginTop: 14,
                padding: 10,
                background: "transparent",
                border: 0,
                color: "#1749a4",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Forgot password?
            </button>

            {message && (
              <p
                role="alert"
                style={{
                  color: "#b42318",
                  marginTop: 15,
                  overflowWrap: "anywhere",
                }}
              >
                {message}
              </p>
            )}
          </form>

          <p style={{ color: "#667085", fontSize: 12 }}>
            Authorized business owners only.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f4f7fc",
        padding: 20,
        color: "#17243b",
      }}
    >
      <div style={{ maxWidth: 1100, margin: "auto" }}>
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            padding: "15px 0",
            borderBottom: "1px solid #dce5f7",
          }}
        >
          <b style={{ color: "#1749a4", fontSize: 19 }}>
            GENTU'S ADMIN
          </b>

          <div>
            <span style={{ fontSize: 12, marginRight: 12 }}>
              {user}
            </span>

            <button onClick={logout} style={buttonStyle}>
              Sign out
            </button>
          </div>
        </header>

        <section style={{ padding: "35px 0 20px" }}>
          <p style={{ color: "#1749a4", fontWeight: 800 }}>
            BUSINESS MANAGEMENT
          </p>

          <h1 style={{ fontSize: 34, margin: "8px 0" }}>
            Order dashboard
          </h1>

          <p style={{ color: "#667085" }}>
            Manage your customer laundry orders.
          </p>

          <button onClick={loadOrders} style={buttonStyle}>
            Refresh orders ↻
          </button>
        </section>

        {message && (
          <p
            role="status"
            style={{
              color: "#1749a4",
              background: "#eaf1ff",
              padding: 12,
              borderRadius: 8,
              overflowWrap: "anywhere",
            }}
          >
            {message}
          </p>
        )}

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
            gap: 12,
          }}
        >
          {[
            ["Total orders", orders.length],
            [
              "New orders",
              orders.filter((o) => o.status === "New").length,
            ],
            [
              "In progress",
              orders.filter((o) =>
                ["Received", "Washing", "Ironing"].includes(o.status)
              ).length,
            ],
            ["Estimated value", money(totalValue)],
          ].map(([label, value]) => (
            <article key={String(label)} style={cardStyle}>
              <small style={{ color: "#667085" }}>{label}</small>
              <h2 style={{ margin: "10px 0 0", fontSize: 25 }}>
                {value}
              </h2>
            </article>
          ))}
        </section>

        <section style={{ marginTop: 35 }}>
          <h2>Customer orders</h2>

          <label
            htmlFor="order-search"
            style={{
              display: "block",
              fontWeight: 700,
              marginTop: 15,
            }}
          >
            Search customer orders
          </label>

          <input
            id="order-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone number or order number..."
            style={inputStyle}
          />

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
              marginTop: 18,
            }}
          >
            <p style={{ color: "#667085", margin: 0 }}>
              Showing {filteredOrders.length} of {orders.length} orders
            </p>

            <select
              aria-label="Filter orders by status"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              style={{ ...inputStyle, width: "auto", minWidth: 150 }}
            >
              <option value="All">All orders</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {filteredOrders.length === 0 ? (
            <article style={cardStyle}>
              <h3>No matching orders found</h3>
              <p style={{ color: "#667085" }}>
                Try another customer name, phone number, order number
                or status filter.
              </p>

              {(search || filter !== "All") && (
                <button
                  onClick={() => {
                    setSearch("");
                    setFilter("All");
                  }}
                  style={buttonStyle}
                >
                  Clear search and filters
                </button>
              )}
            </article>
          ) : (
            filteredOrders.map((order) => {
              const total = Number(order.estimated_amount || 0);
              const paid = Number(order.amount_paid || 0);
              const balance = Math.max(0, total - paid);

              return (
                <article key={order.id} style={cardStyle}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 12,
                    }}
                  >
                    <div>
                      <h3 style={{ margin: 0 }}>
                        {order.customer_name}
                      </h3>
                      <small style={{ color: "#667085" }}>
                        {order.order_number} ·{" "}
                        {new Date(order.created_at).toLocaleString()}
                      </small>
                    </div>

                    <strong style={{ fontSize: 21 }}>
                      {money(total)}
                    </strong>
                  </div>

                  <p style={{ lineHeight: 1.8 }}>
                    <b>Phone:</b> {order.customer_phone}
                    <br />
                    <b>Service:</b> {order.service}
                    <br />
                    <b>Collection:</b> {order.collection_method}
                    <br />
                    <b>Items:</b> {order.total_items}
                    <br />
                    <b>Address:</b>{" "}
                    {order.customer_address || "Not provided"}
                  </p>

                  <div
                    style={{
                      background: "#f3f6fb",
                      padding: 12,
                      borderRadius: 7,
                    }}
                  >
                    <b>Clothes ordered</b>
                    <p style={{ marginBottom: 0 }}>
                      {(order.items || [])
                        .map(
                          (item) => `${item.name} × ${item.quantity}`
                        )
                        .join(" · ")}
                    </p>
                  </div>

                  {order.preferred_date && (
                    <p>
                      <b>Preferred date:</b> {order.preferred_date}
                    </p>
                  )}

                  {order.special_instructions && (
                    <p>
                      <b>Instructions:</b> {order.special_instructions}
                    </p>
                  )}

                  <div
                    style={{
                      marginTop: 20,
                      padding: 15,
                      background: "#f3f6fb",
                      borderRadius: 9,
                    }}
                  >
                    <h3 style={{ marginTop: 0 }}>Payment tracking</h3>

                    <p>
                      <b>Total amount:</b> {money(total)}
                    </p>

                    <label style={{ display: "block" }}>
                      <b>Amount paid (₦)</b>
                      <input
                        type="number"
                        min="0"
                        max={total}
                        step="0.01"
                        value={paid}
                        onChange={(e) =>
                          updateLocalPayment(
                            order.id,
                            Number(e.target.value)
                          )
                        }
                        style={inputStyle}
                      />
                    </label>

                    <p>
                      <b>Outstanding balance:</b>{" "}
                      <span style={{ color: balance > 0 ? "#b42318" : "#067647" }}>
                        {money(balance)}
                      </span>
                    </p>

                    <p>
                      <b>Payment status:</b>{" "}
                      <strong>{order.payment_status || "Unpaid"}</strong>
                    </p>

                    <button
                      onClick={() => savePayment(order)}
                      disabled={savingPayment === order.id}
                      style={{
                        ...buttonStyle,
                        opacity: savingPayment === order.id ? 0.6 : 1,
                      }}
                    >
                      {savingPayment === order.id
                        ? "Saving..."
                        : "Save payment"}
                    </button>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: 12,
                      marginTop: 18,
                    }}
                  >
                    <label>
                      <b>Order status: </b>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateStatus(order.id, e.target.value)
                        }
                        style={{ ...inputStyle, width: "auto" }}
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </label>

                    <button
                      onClick={() => generateReceipt(order)}
                      style={buttonStyle}
                    >
                      Generate receipt
                    </button>

                    <button
                      onClick={() => sendReceiptWhatsApp(order)}
                      style={{
                        ...buttonStyle,
                        background: "#128c4a",
                      }}
                    >
                      Send receipt on WhatsApp
                    </button>

                    <button
                      onClick={() => deleteOrder(order.id)}
                      style={{
                        background: "#fff1f0",
                        color: "#b42318",
                        border: 0,
                        borderRadius: 7,
                        padding: 12,
                        cursor: "pointer",
                      }}
                    >
                      Delete order
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </section>
      </div>
    </main>
  );
}
