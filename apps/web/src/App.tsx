import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import {
  GuestRoute,
  ProtectedRoute,
} from "./components/auth/auth-guard";

import { LoginPage } from "./pages/auth/login";
import { SignupPage } from "./pages/auth/signup";
import { ForgotPasswordPage } from "./pages/auth/forgot-password";
import { ResetPasswordPage } from "./pages/auth/reset-password";
import { DashboardPage } from "./pages/dashboard";
import { GoalsPage } from "./pages/goals/goals";

export default function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route
          path="/entrar"
          element={<LoginPage />}
        />

        <Route
          path="/criar-conta"
          element={<SignupPage />}
        />

        <Route
          path="/recuperar-senha"
          element={<ForgotPasswordPage />}
        />

        <Route
          path="/redefinir-senha"
          element={<ResetPasswordPage />}
        />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route
          path="/"
          element={<DashboardPage />}
        />

        <Route
          path="/metas"
          element={<GoalsPage />}
        />
      </Route>

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}