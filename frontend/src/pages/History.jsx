import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchHistory = async () => {
      try {
        const response = await api.get('/api/interviews/history');
        if (response.data.success) {
          setHistory(response.data.data);
        } else {
          setError(response.data.error || 'Failed to fetch history');
        }
      } catch (err) {
        console.error('History fetch error:', err);
        if (err.response?.status === 401) {
          setError('Authentication required. Please log in again.');
          // Clear invalid token
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          navigate('/login');
        } else if (err.response?.status === 403) {
          setError('Access denied. Please log in again.');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          navigate('/login');
        } else {
          setError(err.response?.data?.error || 'Failed to fetch history. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-[#0A0F1E] text-white p-8">
      <h1 className="text-3xl font-bold mb-4">Interview History</h1>

      {loading && <p>Loading history...</p>}
      {error && <p className="text-red-400">{error}</p>}

      {!loading && !error && history.length === 0 && (
        <p className="text-gray-300">No interview history yet. Complete a session first.</p>
      )}

      {!loading && !error && history.length > 0 && (
        <div className="space-y-4">
          {history.map((item) => {
            const totalFeedback = item.feedback?.reduce((acc, f) => acc + (f.score || 0), 0) || 0;
            const averageScore = item.feedback?.length ? (totalFeedback / item.feedback.length).toFixed(1) : 'N/A';

            return (
              <div key={item._id} className="bg-white/10 p-4 rounded-xl border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-semibold text-lg">{item.role} ({item.topic})</div>
                  <span className="text-xs text-gray-400">{new Date(item.createdAt).toLocaleString()}</span>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-300 mb-2">
                  <span>Status: {item.status || 'unknown'}</span>
                  <span>Questions: {item.questions?.length || 0}</span>
                  <span>Answered: {item.answers?.length || 0}</span>
                  <span>Avg Score: {averageScore}</span>
                </div>

                {item.questions?.length > 0 && (
                  <div className="text-sm text-gray-300 mb-2">Questions Breakdown:</div>
                )}
                <div className="space-y-2">
                  {item.questions?.map((q, idx) => {
                    const answerObj = item.answers?.find(a => a.questionIndex === q.questionIndex);
                    const feedbackObj = item.feedback?.find(f => f.questionIndex === q.questionIndex);

                    return (
                      <div key={q.questionIndex} className="bg-white/5 rounded-lg p-3">
                        <div className="text-gray-100 font-medium">Q{idx + 1}: {q.text}</div>
                        <div className="text-gray-300 text-xs mt-1">Your answer: {answerObj?.text || 'N/A'}</div>
                        <div className="text-gray-300 text-xs">Feedback: {feedbackObj?.text || 'N/A'}</div>
                        <div className="text-gray-300 text-xs">Score: {feedbackObj?.score ?? 'N/A'}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default History;
