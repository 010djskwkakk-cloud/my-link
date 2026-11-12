"use client";

import React from "react";
import LandingPage from "./LandingPage";

interface UnauthenticatedNoticeProps {
  onPreviewSample?: () => void;
}

export default function UnauthenticatedNotice({ onPreviewSample }: UnauthenticatedNoticeProps) {
  return <LandingPage onPreviewSample={onPreviewSample} isLoggedIn={false} />;
}
