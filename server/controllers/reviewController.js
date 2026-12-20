const Review = require('../models/Review.js');
const { createNotification } = require('../utils/notifications');

const REVIEW_STATUSES = ['pending', 'approved', 'rejected'];

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Submit a new review (public - called by the "Write a Review" form)
// @route   POST /api/reviews
// New reviews are saved as "pending" and stay hidden until an admin approves them.
const createReview = async (req, res) => {
  try {
    const { name, location, rating, text } = req.body || {};

    if (!name || !rating || !text) {
      return res.status(400).json({ message: 'Name, rating and review text are required' });
    }

    const numericRating = Number(rating);
    if (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const review = await Review.create({
      name: String(name),
      location: location ? String(location) : '',
      rating: numericRating,
      text: String(text),
      status: 'pending',
    });

    createNotification({
      type: 'review',
      title: 'New review awaiting approval',
      message: `${review.name} left a ${numericRating}-star review.`,
      priority: 'low',
      targetType: 'review',
      targetId: review._id,
      actionUrl: '/admin/reviews',
    });

    res.status(201).json({
      status: 'pending',
      message: 'Thank you. Your review will appear once our team has checked it.',
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Please check your review and try again' });
    }
    console.error('Review creation failed:', error);
    res.status(500).json({ message: 'Unable to submit review right now' });
  }
};

// @desc    Get approved reviews, newest first (public - Reviews page + homepage)
// @route   GET /api/reviews
const getReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ status: 'approved' })
      .select('name location rating text createdAt')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    console.error('Review listing failed:', error);
    res.status(500).json({ message: 'Unable to load reviews right now' });
  }
};

// @desc    Get reviews in any status, paginated (admin only - moderation)
// @route   GET /api/reviews/admin/list
const getAdminReviews = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const filter = {};
    if (REVIEW_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      const search = new RegExp(escapeRegex(req.query.search.trim().slice(0, 100)), 'i');
      filter.$or = [{ name: search }, { text: search }, { location: search }];
    }

    const [data, total] = await Promise.all([
      Review.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Review.countDocuments(filter),
    ]);

    res.json({
      data,
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      limit,
    });
  } catch (error) {
    console.error('Admin review listing failed:', error);
    res.status(500).json({ message: 'Unable to load reviews right now' });
  }
};

// @desc    Approve or reject a review (admin only - moderation)
// @route   PATCH /api/reviews/:id/status
const updateReviewStatus = async (req, res) => {
  try {
    const status = req.body?.status;
    if (!REVIEW_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid review status' });
    }

    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    review.status = status;
    await review.save();
    res.json(review);
  } catch (error) {
    console.error('Review status update failed:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// @desc    Delete a review (admin only - moderation)
// @route   DELETE /api/reviews/:id
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    await review.deleteOne();
    res.json({ message: 'Review removed' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  createReview,
  getReviews,
  getAdminReviews,
  updateReviewStatus,
  deleteReview,
};
