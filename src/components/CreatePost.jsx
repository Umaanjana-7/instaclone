import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Post = ({ post, onUpdate }) => {
    const { user } = useAuth();
    const [comment, setComment] = useState('');
    const [showComments, setShowComments] = useState(false);

    const handleLike = async () => {
        try {
            if (post.likes.includes(user.id)) {
                await api.post(`/posts/${post._id}/unlike`);
            } else {
                await api.post(`/posts/${post._id}/like`);
            }
            onUpdate && onUpdate();
        } catch (error) {
            console.error('Error liking post:', error);
        }
    };

    const handleComment = async (e) => {
        e.preventDefault();
        if (!comment.trim()) return;

        try {
            await api.post(`/posts/${post._id}/comments`, { text: comment });
            setComment('');
            onUpdate && onUpdate();
        } catch (error) {
            console.error('Error adding comment:', error);
        }
    };

    return (
        <div className="post-card">
            <div className="post-header">
                <Link to={`/profile/${post.user._id}`} className="user-info">
                    <img 
                        src={post.user.profilePicture || '/default-avatar.png'} 
                        alt={post.user.username}
                        className="avatar"
                    />
                    <span className="username">{post.user.username}</span>
                </Link>
            </div>

            <img src={post.imageUrl} alt="Post" className="post-image" />

            <div className="post-actions">
                <button onClick={handleLike} className="like-btn">
                    {post.likes.includes(user.id) ? '❤️' : '🤍'} 
                    {post.likes.length}
                </button>
                <button onClick={() => setShowComments(!showComments)}>
                    💬 {post.comments.length}
                </button>
            </div>

            <div className="post-caption">
                <strong>{post.user.username}</strong> {post.caption}
            </div>

            {showComments && (
                <div className="comments-section">
                    {post.comments.map(comment => (
                        <div key={comment._id} className="comment">
                            <strong>{comment.user.username}</strong> {comment.text}
                        </div>
                    ))}
                </div>
            )}

            <form onSubmit={handleComment} className="comment-form">
                <input
                    type="text"
                    placeholder="Add a comment..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                />
                <button type="submit">Post</button>
            </form>
        </div>
    );
};

export default Post;