import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import { UserOrder } from "@/lib/queries/account";

// ── Fonts ──────────────────────────────────────────────────────────────────
// Cormorant Garamond — Google Fonts
Font.register({
  family: "Cormorant",
  fonts: [
    {
      src: "https://fonts.gstatic.com/s/cormorantgaramond/v16/co3YmX5slCNuHLi8bLeY9MK7whWMhyjQAllvuQ.woff2",
      fontWeight: 300,
    },
    {
      src: "https://fonts.gstatic.com/s/cormorantgaramond/v16/co3bmX5slCNuHLi8bLeY9MK7whWMhyjYrEPjuw.woff2",
      fontWeight: 400,
    },
  ],
});

Font.register({
  family: "Inter",
  fonts: [
    {
      src: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff2",
      fontWeight: 400,
    },
    {
      src: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuI6fAZ9hiJ-Ek-_EeA.woff2",
      fontWeight: 500,
    },
  ],
});

// ── Palette (stone) ────────────────────────────────────────────────────────
const C = {
  black: "#1c1917", // stone-900
  dark: "#292524", // stone-800
  mid: "#78716c", // stone-500
  muted: "#a8a29e", // stone-400
  light: "#e7e5e4", // stone-200
  lighter: "#f5f5f4", // stone-100
  bg: "#fafaf9", // stone-50
  white: "#ffffff",
  gold: "#c4a882", // Nixbird accent
};

// ── Styles ─────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  page: {
    fontFamily: "Inter",
    fontSize: 9,
    color: C.dark,
    backgroundColor: C.white,
    paddingTop: 48,
    paddingBottom: 48,
    paddingHorizontal: 52,
  },

  // ── Header ──
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 36,
  },
  brandBlock: {
    flexDirection: "column",
    gap: 2,
  },
  brandName: {
    fontFamily: "Cormorant",
    fontWeight: 300,
    fontSize: 26,
    color: C.black,
    letterSpacing: 2,
  },
  brandTagline: {
    fontSize: 7.5,
    color: C.muted,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  invoiceLabel: {
    fontFamily: "Cormorant",
    fontWeight: 300,
    fontSize: 20,
    color: C.black,
    letterSpacing: 1,
    textAlign: "right",
  },
  invoiceMeta: {
    fontSize: 7.5,
    color: C.muted,
    textAlign: "right",
    marginTop: 3,
    letterSpacing: 0.5,
  },

  // ── Divider ──
  divider: {
    height: 0.5,
    backgroundColor: C.light,
    marginVertical: 20,
  },
  dividerDark: {
    height: 1,
    backgroundColor: C.black,
    marginVertical: 20,
  },

  // ── From / To ──
  addressRow: {
    flexDirection: "row",
    gap: 40,
    marginBottom: 28,
  },
  addressBlock: {
    flex: 1,
  },
  addressLabel: {
    fontSize: 7,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: C.gold,
    marginBottom: 8,
  },
  addressName: {
    fontFamily: "Cormorant",
    fontWeight: 400,
    fontSize: 14,
    color: C.black,
    marginBottom: 3,
  },
  addressLine: {
    fontSize: 8.5,
    color: C.mid,
    lineHeight: 1.6,
  },

  // ── Status pill ──
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 28,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: C.black,
    borderRadius: 99,
  },
  statusText: {
    fontSize: 7,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: C.white,
  },
  orderDate: {
    fontSize: 8,
    color: C.muted,
    letterSpacing: 0.5,
  },

  // ── Table ──
  tableHeader: {
    flexDirection: "row",
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: C.dark,
    marginBottom: 2,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: C.lighter,
    alignItems: "center",
  },
  colNo: {
    width: 24,
    fontSize: 7.5,
    color: C.muted,
    letterSpacing: 0.5,
  },
  colProduct: {
    flex: 1,
  },
  colSize: {
    width: 40,
    textAlign: "center",
  },
  colQty: {
    width: 36,
    textAlign: "center",
  },
  colPrice: {
    width: 64,
    textAlign: "right",
  },
  colTotal: {
    width: 72,
    textAlign: "right",
  },
  headerText: {
    fontSize: 7,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: C.muted,
  },
  cellText: {
    fontSize: 8.5,
    color: C.dark,
  },
  cellMuted: {
    fontSize: 7.5,
    color: C.muted,
    marginTop: 2,
  },

  // ── Totals ──
  totalsBlock: {
    alignItems: "flex-end",
    marginTop: 16,
    gap: 0,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 24,
    paddingVertical: 5,
    width: 220,
  },
  totalLabel: {
    fontSize: 8,
    color: C.muted,
    letterSpacing: 0.5,
    flex: 1,
    textAlign: "right",
  },
  totalValue: {
    fontSize: 8.5,
    color: C.dark,
    width: 72,
    textAlign: "right",
  },
  grandTotalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 24,
    paddingVertical: 8,
    width: 220,
    borderTopWidth: 0.5,
    borderTopColor: C.dark,
    marginTop: 4,
  },
  grandLabel: {
    fontSize: 9,
    color: C.black,
    letterSpacing: 1,
    textTransform: "uppercase",
    flex: 1,
    textAlign: "right",
  },
  grandValue: {
    fontFamily: "Cormorant",
    fontWeight: 400,
    fontSize: 16,
    color: C.black,
    width: 72,
    textAlign: "right",
  },

  // ── Footer ──
  footer: {
    position: "absolute",
    bottom: 36,
    left: 52,
    right: 52,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  footerLeft: {
    fontSize: 7.5,
    color: C.muted,
    lineHeight: 1.7,
    maxWidth: 260,
  },
  footerRight: {
    fontSize: 7,
    color: C.muted,
    textAlign: "right",
    letterSpacing: 0.5,
  },
  footerBrand: {
    fontFamily: "Cormorant",
    fontWeight: 300,
    fontSize: 11,
    color: C.gold,
    letterSpacing: 2,
    marginBottom: 3,
  },
  footerDivider: {
    height: 0.5,
    backgroundColor: C.light,
    marginBottom: 16,
  },
});

// ── Types ──────────────────────────────────────────────────────────────────
type Props = {
  order: UserOrder;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  shippingAddress?: string;
};

// ── Component ──────────────────────────────────────────────────────────────
export default function InvoicePDF({
  order,
  customerName,
  customerEmail,
  customerPhone,
  shippingAddress,
}: Props) {
  const invoiceNo = `NB-${order.id.slice(0, 8).toUpperCase()}`;
  const orderDate = order.created_at
    ? new Date(order.created_at).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

  const subtotal = order.order_items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const shipping =
    order.total_price - subtotal > 0 ? order.total_price - subtotal : 0;
  const status =
    (order.status ?? "pending").charAt(0).toUpperCase() +
    (order.status ?? "pending").slice(1);

  return (
    <Document
      title={`Nixbird Invoice ${invoiceNo}`}
      author="Nixbird"
      subject={`Order ${invoiceNo}`}
    >
      <Page size="A4" style={s.page}>
        {/* ── Header ── */}
        <View style={s.header}>
          <View style={s.brandBlock}>
            <Text style={s.brandName}>NIXBIRD</Text>
            <Text style={s.brandTagline}>Fashion & Lifestyle</Text>
          </View>
          <View>
            <Text style={s.invoiceLabel}>Invoice</Text>
            <Text style={s.invoiceMeta}>No. {invoiceNo}</Text>
            <Text style={s.invoiceMeta}>Date: {orderDate}</Text>
          </View>
        </View>

        <View style={s.dividerDark} />

        {/* ── FROM / TO ── */}
        <View style={s.addressRow}>
          <View style={s.addressBlock}>
            <Text style={s.addressLabel}>From</Text>
            <Text style={s.addressName}>Nixbird</Text>
            <Text style={s.addressLine}>Dhaka, Bangladesh</Text>
            <Text style={s.addressLine}>support@nixbird.com</Text>
            <Text style={s.addressLine}>nixbird.com</Text>
          </View>
          <View style={s.addressBlock}>
            <Text style={s.addressLabel}>Bill To</Text>
            <Text style={s.addressName}>{customerName || "Customer"}</Text>
            <Text style={s.addressLine}>{customerEmail}</Text>
            {customerPhone && (
              <Text style={s.addressLine}>{customerPhone}</Text>
            )}
            {shippingAddress && (
              <Text style={s.addressLine}>{shippingAddress}</Text>
            )}
          </View>
        </View>

        {/* ── Status + Date ── */}
        <View style={s.statusRow}>
          <View style={s.statusPill}>
            <Text style={s.statusText}>{status}</Text>
          </View>
          <Text style={s.orderDate}>Order placed on {orderDate}</Text>
        </View>

        {/* ── Items Table ── */}
        {/* Header row */}
        <View style={s.tableHeader}>
          <Text style={[s.colNo, s.headerText]}>#</Text>
          <Text style={[s.colProduct, s.headerText]}>Product</Text>
          <Text style={[s.colSize, s.headerText]}>Size</Text>
          <Text style={[s.colQty, s.headerText]}>Qty</Text>
          <Text style={[s.colPrice, s.headerText]}>Price</Text>
          <Text style={[s.colTotal, s.headerText]}>Total</Text>
        </View>

        {/* Item rows */}
        {order.order_items.map((item, i) => (
          <View key={item.id} style={s.tableRow}>
            <Text style={[s.colNo, s.cellMuted]}>{i + 1}</Text>
            <View style={s.colProduct}>
              <Text style={s.cellText}>{item.product_name}</Text>
            </View>
            <Text style={[s.colSize, s.cellText, { textAlign: "center" }]}>
              {item.size}
            </Text>
            <Text style={[s.colQty, s.cellText, { textAlign: "center" }]}>
              {item.quantity}
            </Text>
            <Text style={[s.colPrice, s.cellText]}>
              {"\u09F3"}
              {item.price.toLocaleString()}
            </Text>
            <Text style={[s.colTotal, s.cellText]}>
              {"\u09F3"}
              {(item.price * item.quantity).toLocaleString()}
            </Text>
          </View>
        ))}

        {/* ── Totals ── */}
        <View style={s.totalsBlock}>
          <View style={s.totalRow}>
            <Text style={s.totalLabel}>Subtotal</Text>
            <Text style={s.totalValue}>
              {"\u09F3"}
              {subtotal.toLocaleString()}
            </Text>
          </View>
          <View style={s.totalRow}>
            <Text style={s.totalLabel}>Shipping</Text>
            <Text style={s.totalValue}>
              {shipping === 0 ? "Free" : `\u09F3${shipping}`}
            </Text>
          </View>
          <View style={s.grandTotalRow}>
            <Text style={s.grandLabel}>Total</Text>
            <Text style={s.grandValue}>
              {"\u09F3"}
              {order.total_price.toLocaleString()}
            </Text>
          </View>
        </View>

        {/* ── Footer ── */}
        <View style={s.footer}>
          <View>
            <View style={s.footerDivider} />
            <Text style={s.footerLeft}>
              Thank you for shopping with Nixbird.{"\n"}
              For any queries, contact us at support@nixbird.com{"\n"}
              Returns accepted within 7 days of delivery.
            </Text>
          </View>
          <View>
            <Text style={s.footerBrand}>NIXBIRD</Text>
            <Text style={s.footerRight}>nixbird.com</Text>
            <Text style={s.footerRight}>Invoice {invoiceNo}</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
