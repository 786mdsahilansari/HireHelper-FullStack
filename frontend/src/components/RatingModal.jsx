import { useState } from 'react';
import { submitRating } from '../api/ratingAPI';
import toast from 'react-hot-toast';
import './RatingModal.css';

const RatingModal = ({ task, onClose, onRatingSubmitted }) => {
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!review.trim()) {
      toast.error('Please write a short review');
      return;
    }

    setLoading(true);
    try {
      await submitRating({
        taskId: task._id,
        rating,
        review
      });
      toast.success('Thank you for your review!');
      onRatingSubmitted();
      onClose();
    } catch (error) {
      toast.error(error.message || 'Failed to submit rating');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content rating-modal">
        <div className="modal-header">
          <h2>Rate the Helper</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        <p className="modal-subtitle">How was your experience with the help for "{task.title}"?</p>

        <form onSubmit={handleSubmit}>
          <div className="stars-container">
            {[1, 2, 3, 4, 5].map((s) => (
              <span
                key={s}
                className={s <= rating ? 'star-input filled' : 'star-input'}
                onClick={() => setRating(s)}
              >
                ★
              </span>
            ))}
          </div>

          <div className="form-group">
            <label>Your Review</label>
            <textarea
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="Tell others about your experience..."
              rows="4"
              required
            ></textarea>
          </div>

          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RatingModal;
