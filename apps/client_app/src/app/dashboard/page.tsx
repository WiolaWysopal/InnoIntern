'use client';

import ProtectedRoute from '../../components/layout/protected-route';
import { useAuth } from '../../hooks/use-auth';
import Button from '../../components/ui/button';

export default function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <ProtectedRoute>
      <main className="page-center">
        <div className="form-card">
          <h1 className="page-title">Dashboard</h1>

          <p>✅ You are logged in</p>

          <div>
            <div>
              <p>
                <strong>User ID:</strong> {user?.id}
              </p>
            </div>
          </div>

          <Button onClick={logout}>Logout</Button>
        </div>
      </main>
    </ProtectedRoute>
  );
}
