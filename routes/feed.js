const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Post = require('../models/Post');

// Get user feed (posts from followed users)
router.get('/', auth, async (req, res) => {
    try {
        const currentUser = await req.user.populate('following');
        
        // Get IDs of followed users plus current user
        const userIds = [req.user._id, ...currentUser.following.map(user => user._id)];

        const posts = await Post.find({ user: { $in: userIds } })
            .populate('user', 'username profilePicture')
            .populate({
                path: 'comments',
                populate: {
                    path: 'user',
                    select: 'username profilePicture'
                },
                options: { limit: 2 } // Show only 2 recent comments in feed
            })
            .sort({ createdAt: -1 });

        res.json(posts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;