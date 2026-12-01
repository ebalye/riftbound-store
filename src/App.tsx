import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ProtectedAdminRoute } from "@/components/auth/ProtectedAdminRoute";
import { FeatureLockedPage } from "@/components/ui/FeatureLockedPage";
import { FEATURES } from "@/lib/features";

const StorefrontPage = lazy(() => import("@/pages/StorefrontPage").then((m) => ({ default: m.StorefrontPage })));
const CatalogPage = lazy(() => import("@/pages/CatalogPage").then((m) => ({ default: m.CatalogPage })));
const CardDetailPage = lazy(() => import("@/pages/CardDetailPage").then((m) => ({ default: m.CardDetailPage })));
const DeckbuilderPage = lazy(() => import("@/pages/DeckbuilderPage").then((m) => ({ default: m.DeckbuilderPage })));
const PublicDeckPage = lazy(() => import("@/pages/PublicDeckPage").then((m) => ({ default: m.PublicDeckPage })));
const AccountPage = lazy(() => import("@/pages/AccountPage").then((m) => ({ default: m.AccountPage })));
const BinderPage = lazy(() => import("@/pages/BinderPage").then((m) => ({ default: m.BinderPage })));
const BuylistPage = lazy(() => import("@/pages/BuylistPage").then((m) => ({ default: m.BuylistPage })));
const MetaPage = lazy(() => import("@/pages/MetaPage").then((m) => ({ default: m.MetaPage })));
const CheckoutPage = lazy(() => import("@/pages/CheckoutPage").then((m) => ({ default: m.CheckoutPage })));
const CheckoutSuccessPage = lazy(() => import("@/pages/CheckoutSuccessPage").then((m) => ({ default: m.CheckoutSuccessPage })));
const CheckoutFailedPage = lazy(() => import("@/pages/CheckoutFailedPage").then((m) => ({ default: m.CheckoutFailedPage })));
const DashboardLoginPage = lazy(() => import("@/pages/DashboardLoginPage").then((m) => ({ default: m.DashboardLoginPage })));
const SignupPage = lazy(() => import("@/pages/SignupPage").then((m) => ({ default: m.SignupPage })));
const AuthCallbackPage = lazy(() => import("@/pages/AuthCallbackPage").then((m) => ({ default: m.AuthCallbackPage })));
const DashboardOrdersPage = lazy(() => import("@/pages/DashboardOrdersPage").then((m) => ({ default: m.DashboardOrdersPage })));
const DashboardOrderDetailPage = lazy(() => import("@/pages/DashboardOrderDetailPage").then((m) => ({ default: m.DashboardOrderDetailPage })));
const DashboardInventoryPage = lazy(() => import("@/pages/DashboardInventoryPage").then((m) => ({ default: m.DashboardInventoryPage })));

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09090B]">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-700 border-t-white" />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<StorefrontPage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/cards/:slug" element={<CardDetailPage />} />
          <Route path="/deckbuilder" element={<DeckbuilderPage />} />
          <Route path="/decks/:id" element={<PublicDeckPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route
            path="/binder"
            element={
              FEATURES.binder ? (
                <BinderPage />
              ) : (
                <FeatureLockedPage
                  title="Personal Binder is coming soon"
                  description="We are finishing personal binder tracking and collection valuation. Check back soon."
                />
              )
            }
          />
          <Route
            path="/buylist"
            element={
              FEATURES.buylist ? (
                <BuylistPage />
              ) : (
                <FeatureLockedPage
                  title="Buylist & Trade-In is coming soon"
                  description="We are setting up automated trade-in quotes and buylist submissions. Check back soon."
                />
              )
            }
          />
          <Route
            path="/meta"
            element={
              FEATURES.metaHub ? (
                <MetaPage />
              ) : (
                <FeatureLockedPage
                  title="Meta Hub is being overhauled"
                  description="We are rebuilding the competitive meta list and tournament tier breakdowns. Check back soon."
                />
              )
            }
          />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/checkout/success" element={<CheckoutSuccessPage />} />
          <Route path="/checkout/failed" element={<CheckoutFailedPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/dashboard/login" element={<DashboardLoginPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/dashboard" element={<ProtectedAdminRoute><DashboardOrdersPage /></ProtectedAdminRoute>} />
          <Route path="/dashboard/orders/:id" element={<ProtectedAdminRoute><DashboardOrderDetailPage /></ProtectedAdminRoute>} />
          <Route path="/dashboard/inventory" element={<ProtectedAdminRoute><DashboardInventoryPage /></ProtectedAdminRoute>} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
