import { BrowserRouter, Route, Routes } from "react-router-dom";
import { StorefrontPage } from "@/pages/StorefrontPage";
import { CatalogPage } from "@/pages/CatalogPage";
import { CardDetailPage } from "@/pages/CardDetailPage";
import { DeckbuilderPage } from "@/pages/DeckbuilderPage";
import { PublicDeckPage } from "@/pages/PublicDeckPage";
import { AccountPage } from "@/pages/AccountPage";
import { BinderPage } from "@/pages/BinderPage";
import { BuylistPage } from "@/pages/BuylistPage";
import { MetaPage } from "@/pages/MetaPage";
import { CheckoutPage } from "@/pages/CheckoutPage";
import { CheckoutSuccessPage } from "@/pages/CheckoutSuccessPage";
import { CheckoutFailedPage } from "@/pages/CheckoutFailedPage";
import { DashboardLoginPage } from "@/pages/DashboardLoginPage";
import { SignupPage } from "@/pages/SignupPage";
import { AuthCallbackPage } from "@/pages/AuthCallbackPage";
import { DashboardOrdersPage } from "@/pages/DashboardOrdersPage";
import { DashboardOrderDetailPage } from "@/pages/DashboardOrderDetailPage";
import { DashboardInventoryPage } from "@/pages/DashboardInventoryPage";
import { ProtectedAdminRoute } from "@/components/auth/ProtectedAdminRoute";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<StorefrontPage />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/cards/:slug" element={<CardDetailPage />} />
        <Route path="/deckbuilder" element={<DeckbuilderPage />} />
        <Route path="/decks/:id" element={<PublicDeckPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/binder" element={<BinderPage />} />
        <Route path="/buylist" element={<BuylistPage />} />
        <Route path="/meta" element={<MetaPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/checkout/success" element={<CheckoutSuccessPage />} />
        <Route path="/checkout/failed" element={<CheckoutFailedPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/dashboard/login" element={<DashboardLoginPage />} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedAdminRoute>
              <DashboardOrdersPage />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/dashboard/orders/:id"
          element={
            <ProtectedAdminRoute>
              <DashboardOrderDetailPage />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/dashboard/inventory"
          element={
            <ProtectedAdminRoute>
              <DashboardInventoryPage />
            </ProtectedAdminRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
