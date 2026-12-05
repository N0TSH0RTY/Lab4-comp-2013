import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import HomePage from "./components/homePage";
import LoginPage from "./components/LoginPage";
import RegisterPage from "./components/RegisterPage";
import PrivatePage from "./components/PrivatePage";
import PrivateRoute from "./components/PrivateRoute";
import NotAuthorizedPage from "./components/NotAuthorizedPage";
import PageNotFound from "./components/PageNotFound";

export default function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<HomePage />} />

                <Route path="/login" element={<LoginPage />} />

                <Route path="/register" element={<RegisterPage />} />

                <Route path="/notAuthorized" element={<NotAuthorizedPage />} />

                <Route element={<PrivateRoute />}>
                    <Route path="/private" element={<PrivatePage />} />
                </Route>

                <Route path="*" element={<PageNotFound />} />
            </Routes>
        </Router>
    );
}