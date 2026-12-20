const express = require('express');
const router = express.Router();
const {
  createReview,
  getReviews,
  getAdminReviews,
  updateReviewStatus,
  deleteReview,
} = require('../controllers/reviewController');
const { protectAdmin } = require('../middleware/adminAuth');

router.post('/', createReview);          // public - Write a Review form
router.get('/', getReviews);              // public - Reviews page + homepage
router.get('/admin/list', protectAdmin, getAdminReviews); // admin only - all statuses
router.patch('/:id/status', protectAdmin, updateReviewStatus); // admin only - approve / reject
router.delete('/:id', protectAdmin, deleteReview); // admin only - moderation

module.exports = router;