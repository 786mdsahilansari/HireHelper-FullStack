import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getHelperReviews } from '../api/ratingAPI';
import './HelperProfile.css';

const HelperProfile = () => {
      const { helperId } = useParams();
      const [reviews, setReviews] = useState([]);
      const [loading, setLoading] = useState(true);
      const [stats, setStats] = useState({
            avgRating: 0,
            totalReviews: 0,
            completedTasks: 0
      });

      useEffect(() => {
            loadProfile();
      }, [helperId]);

      const loadProfile = async () => {
            try {
                  const response = await getHelperReviews(helperId);
                  setReviews(response.reviews);

                  if (response.reviews.length > 0) {
                        const total = response.reviews.reduce((acc, rev) => acc + rev.rating, 0);
                        setStats({
                              avgRating: (total / response.reviews.length).toFixed(1),
                              totalReviews: response.reviews.length,
                              completedTasks: response.count // Simplified for now
                        });
                  }
            } catch (error) {
                  console.error('Error loading helper profile:', error);
            } finally {
                  setLoading(false);
            }
      };

      const renderStars = (rating) => {
            return [...Array(5)].map((_, i) => (
                  <span key={i} className={i < rating ? 'star filled' : 'star'}>★</span>
            ));
      };

      if (loading) return <div className="profile-loading">Loading Helper Profile...</div>;

      return (
            <div className="helper-profile">
                  <div className="profile-header">
                        <div className="profile-avatar">
                              {reviews[0]?.helper?.name?.substring(0, 2).toUpperCase() || 'HP'}
                        </div>
                        <div className="profile-info">
                              <h1>Helper Profile</h1>
                              <div className="stats-grid">
                                    <div className="stat-card">
                                          <span className="stat-value">{stats.avgRating} / 5</span>
                                          <span className="stat-label">Average Rating</span>
                                    </div>
                                    <div className="stat-card">
                                          <span className="stat-value">{stats.totalReviews}</span>
                                          <span className="stat-label">Total Reviews</span>
                                    </div>
                                    <div className="stat-card">
                                          <span className="stat-value">{stats.completedTasks}</span>
                                          <span className="stat-label">Tasks Completed</span>
                                    </div>
                              </div>
                        </div>
                  </div>

                  <div className="reviews-section">
                        <h2>What others say</h2>
                        {reviews.length === 0 ? (
                              <p className="no-reviews">No reviews yet for this helper.</p>
                        ) : (
                              <div className="reviews-list">
                                    {reviews.map((review) => (
                                          <div key={review._id} className="review-item">
                                                <div className="review-header">
                                                      <div className="reviewer">{review.user?.name}</div>
                                                      <div className="review-rating">{renderStars(review.rating)}</div>
                                                </div>
                                                <div className="review-task">Task: {review.task?.title}</div>
                                                <p className="review-text">"{review.review}"</p>
                                                <div className="review-date">
                                                      {new Date(review.createdAt).toLocaleDateString()}
                                                </div>
                                          </div>
                                    ))}
                              </div>
                        )}
                  </div>
            </div>
      );
};

export default HelperProfile;
