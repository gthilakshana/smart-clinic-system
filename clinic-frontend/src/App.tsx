import { AuthProvider } from './context/AuthContext';
import { ClinicProvider } from './context/ClinicContext';
import { AppRouter } from './routes/AppRouter';

export default function App() {
  return (
    <AuthProvider>
      <ClinicProvider>
        <AppRouter />
      </ClinicProvider>
    </AuthProvider>
  );
}
