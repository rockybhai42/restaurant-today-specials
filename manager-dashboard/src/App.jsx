import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ProtectedRoute } from './components/ProtectedRoute/ProtectedRoute.jsx';
import { LoginPage } from './pages/LoginPage/LoginPage.jsx';
import { SpecialsListPage } from './pages/SpecialsListPage/SpecialsListPage.jsx';
import { SpecialEditPage } from './pages/SpecialEditPage/SpecialEditPage.jsx';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <SpecialsListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/specials/new"
            element={
              <ProtectedRoute>
                <SpecialEditPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/specials/:id/edit"
            element={
              <ProtectedRoute>
                <SpecialEditPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
