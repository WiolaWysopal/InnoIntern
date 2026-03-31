'use client';

import ProtectedRoute from '../../components/layout/protected-route';
import { useAuth } from '../../hooks/use-auth';

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute>
      <main className="page-center">
        <div className="form-card">
          <h1 className="page-title">Profile</h1>

          <p>This is your basic profile page.</p>

          <div className="profile-box">
            <p>
              <strong>User ID:</strong> {user?.id}
            </p>
          </div>
        </div>
      </main>
    </ProtectedRoute>
  );
}
