'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '../../../components/layout/protected-route';
import {
  acceptFollowRequest,
  getPendingFollowRequests,
  PendingFollowRequestItem,
  rejectFollowRequest,
} from '../../../lib/follows-api';
import { useAuth } from '../../../hooks/use-auth';
import FollowRequestsList from '../../../components/profile/FollowRequestsList';

export default function FollowRequestsPage() {
  const { token } = useAuth();

  const [requests, setRequests] = useState<PendingFollowRequestItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchRequests() {
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        setError('');
        const data = await getPendingFollowRequests(token);
        setRequests(data);
      } catch (err) {
        console.error(err);
        setError('Failed to load follow requests.');
      } finally {
        setIsLoading(false);
      }
    }

    fetchRequests();
  }, [token]);

  const handleAccept = async (followId: string) => {
    if (!token) return;

    try {
      await acceptFollowRequest(followId, token);
      setRequests((prev) => prev.filter((request) => request.id !== followId));
    } catch (err) {
      console.error(err);
      setError('Failed to accept follow request.');
    }
  };

  const handleReject = async (followId: string) => {
    if (!token) return;

    try {
      await rejectFollowRequest(followId, token);
      setRequests((prev) => prev.filter((request) => request.id !== followId));
    } catch (err) {
      console.error(err);
      setError('Failed to reject follow request.');
    }
  };

  return (
    <ProtectedRoute>
      <main className="page-center">
        <div className="form-card">
          <h1 className="page-title">Follow requests</h1>

          {isLoading ? <p>Loading requests...</p> : null}
          {error ? <p className="error-text">{error}</p> : null}

          {!isLoading && !error ? (
            <FollowRequestsList
              requests={requests}
              onAccept={handleAccept}
              onReject={handleReject}
            />
          ) : null}
        </div>
      </main>
    </ProtectedRoute>
  );
}
