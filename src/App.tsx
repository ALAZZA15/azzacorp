import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import StarField from "@/components/StarField";
import Home from "@/pages/Home";
import OtherSoftware from "@/pages/OtherSoftware";
import Placeholder from "@/pages/Placeholder";
import Support from "@/pages/Support";

const AzzaAI = lazy(() => import("@/pages/AzzaAI"));
const EzIndustrionApp = lazy(() => import("@/ezindustrion/App"));

function EzOrbRedirect() {
  useEffect(() => {
    window.location.replace("https://ezorb-pm-q3kx.vercel.app/");
  }, []);

  return null;
}

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  if (pathname === "/ezindustrion" || pathname.startsWith("/ezindustrion/")) {
    return (
      <div className="min-h-dvh bg-page text-foreground">
        <Suspense fallback={<div className="min-h-dvh bg-page" />}>
          <EzIndustrionApp />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="relative min-h-dvh">
      <StarField />
      <div className="relative z-10 flex min-h-dvh flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/other-software" element={<OtherSoftware />} />
            <Route path="/support" element={<Support />} />
            <Route path="/ezorb" element={<EzOrbRedirect />} />
            <Route
              path="/smartkey"
              element={
                <Placeholder
                  title="Smart Key"
                  tagline="A smart access system"
                  description="An Android application that turns your phone into a key — secure, simple, and fast. Currently in active development."
                  accent="mars"
                />
              }
            />
            <Route
              path="/ai"
              element={
                <Suspense fallback={<div className="min-h-[70dvh]" />}>
                  <AzzaAI />
                </Suspense>
              }
            />
            <Route
              path="*"
              element={
                <Placeholder
                  title="Lost in space"
                  tagline="Page not found"
                  description="This corner of the sky doesn't exist yet. Let's head back home."
                  accent="cyan"
                />
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </div>
  );
}