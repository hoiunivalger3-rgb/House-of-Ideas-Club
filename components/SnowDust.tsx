"use client";

import { useEffect } from "react";
import { snowGlobe } from "snowdust";

export default function SnowDust() {
  useEffect(() => {
    snowGlobe();
  }, []);

  return null;
}