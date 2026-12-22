import { ImageResponse } from "next/og"

export const alt = "Bechedaw.com — Give good things a second life"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#ECE8E1",
          color: "#17181B",
          padding: 72,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 14,
              backgroundColor: "#FF5A1F",
              color: "#17181B",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 42,
              fontWeight: 900,
            }}
          >
            B
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: -1 }}>
            bechedaw.com
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 20, letterSpacing: 4, fontWeight: 600 }}>
            VERIFIED · MODERATED · SECURE
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 78,
              fontWeight: 900,
              letterSpacing: -3,
              lineHeight: 1.02,
            }}
          >
            <div>Give good things</div>
            <div>a second life.</div>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#FF5A1F",
            color: "#17181B",
            borderRadius: 12,
            height: 64,
            fontSize: 24,
            fontWeight: 700,
          }}
        >
          Community Buy &amp; Sell Marketplace
        </div>
      </div>
    ),
    { ...size }
  )
}
