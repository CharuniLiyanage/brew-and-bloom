import { BrowserRouter } from "react-router-dom";

import AppRoutes from "./routes/AppRoutes";
import ScrollToTop from "./components/common/ScrollToTop";
import AuthInitializer from "./components/auth/AuthInitializer";

export default function App() {
  return (
    <BrowserRouter>
      <AuthInitializer>
        <ScrollToTop />
        <AppRoutes />
      </AuthInitializer>
    </BrowserRouter>
  );
}