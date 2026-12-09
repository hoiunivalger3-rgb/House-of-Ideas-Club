"use client";

import Snowfall from "react-snowfall";

export default function SnowfallOverlay() {
  return (
    <Snowfall
      snowflakeCount={300}
      style={{
        position: "fixed",
        width: "100vw",
        height: "100vh",
        top: 0,
        left: 0,
        zIndex: 40,
        pointerEvents: "none",
      }}
    />
  );
}