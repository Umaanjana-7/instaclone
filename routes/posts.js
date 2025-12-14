const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

// Create post
router.post('/', auth, async (req, res) => {
    try {
        const { imageUrl, caption } = req.body;

        const post = new Post({
            user: req.user._id,
            imageUrl,
            caption
        });

        await post.save();

        // Add post to user's posts
        req.user.posts.push(post._id);
        await req.user.save();

        res.status(201).json(post);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get post details
router.get('/:postId', auth, async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId)
            .populate('user', 'username profilePicture')
            .populate({
                path: 'comments',
                populate: {
                    path: 'user',
                    select: 'username profilePicture'
                }
            });

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        res.json(post);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Like post
router.post('/:postId/like', auth, async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId);

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        // Check if already liked
        if (post.likes.includes(req.user._id)) {
            return res.status(400).json({ error: 'Post already liked' });
        }

        post.likes.push(req.user._id);
        await post.save();

        res.json({ message: 'Post liked successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Unlike post
router.post('/:postId/unlike', auth, async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId);

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        post.likes = post.likes.filter(
            userId => userId.toString() !== req.user._id.toString()
        );
        await post.save();

        res.json({ message: 'Post unliked successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add comment
router.post('/:postId/comments', auth, async (req, res) => {
    try {
        const { text } = req.body;
        const post = await Post.findById(req.params.postId);

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        const comment = new Comment({
            post: post._id,
            user: req.user._id,
            text
        });

        await comment.save();

        post.comments.push(comment._id);
        await post.save();

        const populatedComment = await Comment.findById(comment._id)
            .populate('user', 'username profilePicture');

        res.status(201).json(populatedComment);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;