import { ImageResponse } from "next/og";
import { getPublic } from "@/server/content";
export const size = { width: 1200, height: 630 };
export const revalidate = 300;
export default async function Image() {
  const { intro } = await getPublic();
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#090b11",
        display: "flex",
        flexDirection: "column",
        padding: 90,
        justifyContent: "center",
        color: "#ff835f",
        fontSize: 46,
      }}
    >
      Software Engineer · {intro.location}
      <div style={{ fontSize: 108, color: "white", marginTop: 42 }}>
        {intro.name}
      </div>
    </div>,
    size,
  );
}
