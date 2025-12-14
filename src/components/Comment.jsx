import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './Comment.css';

const Comment = ({ 
    comment, 
    postId, 
    onUpdate, 
    onDelete,
    showActions = true,
    isNested = false,
    depth = 0 
}) => {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(comment.text);
    const [isLiking, setIsLiking] = useState(false);
    const [likes, setLikes] = useState(comment.likes || []);
    const [showReplies, setShowReplies] = useState(false);
    const [replies, setReplies] = useState([]);
    const [replyText, setReplyText] = useState('');
    const [isReplying, setIsReplying] = useState(false);
    const [isLoadingReplies, setIsLoadingReplies] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [hasMoreReplies, setHasMoreReplies] = useState(false);
    const [replyPage, setReplyPage] = useState(1);

    // Format timestamp
    const formatTimeAgo = (date) => {
        const now = new Date();
        const diffMs = now - new Date(date);
        const diffSecs = Math.floor(diffMs / 1000);
        const diffMins = Math.floor(diffSecs / 60);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);
        const diffWeeks = Math.floor(diffDays / 7);

        if (diffWeeks > 0) {
            return new Date(date).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: diffWeeks > 52 ? 'numeric' : undefined
            });
        } else if (diffDays > 0) {
            return `${diffDays}d`;
        } else if (diffHours > 0) {
            return `${diffHours}h`;
        } else if (diffMins > 0) {
            return `${diffMins}m`;
        } else {
            return 'Just now';
        }
    };

    // Format number
    const formatNumber = (num) => {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
        }
        if (num >= 1000) {
            return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
        }
        return num.toString();
    };

    // Handle like comment
    const handleLikeComment = async () => {
        if (isLiking) return;
        
        setIsLiking(true);
        try {
            if (likes.includes(user.id)) {
                // Unlike
                await api.delete(`/comments/${comment._id}/like`);
                setLikes(likes.filter(id => id !== user.id));
            } else {
                // Like
                await api.post(`/comments/${comment._id}/like`);
                setLikes([...likes, user.id]);
            }
        } catch (error) {
            console.error('Error liking comment:', error);
        } finally {
            setIsLiking(false);
        }
    };

    // Handle edit comment
    const handleEditComment = async (e) => {
        e.preventDefault();
        if (!editText.trim() || editText === comment.text) {
            setIsEditing(false);
            return;
        }

        try {
            await api.put(`/comments/${comment._id}`, { text: editText });
            setIsEditing(false);
            onUpdate && onUpdate();
        } catch (error) {
            console.error('Error editing comment:', error);
        }
    };

    // Handle delete comment
    const handleDeleteComment = async () => {
        if (!window.confirm('Are you sure you want to delete this comment?')) return;
        
        setIsDeleting(true);
        try {
            await api.delete(`/comments/${comment._id}`);
            onDelete && onDelete(comment._id);
        } catch (error) {
            console.error('Error deleting comment:', error);
            alert('Failed to delete comment. Please try again.');
        } finally {
            setIsDeleting(false);
        }
    };

    // Load replies
    const loadReplies = async (loadMore = false) => {
        if (isLoadingReplies) return;
        
        setIsLoadingReplies(true);
        try {
            const page = loadMore ? replyPage + 1 : 1;
            const response = await api.get(`/comments/${comment._id}/replies?page=${page}&limit=5`);
            
            if (loadMore) {
                setReplies(prev => [...prev, ...response.data.comments]);
                setReplyPage(page);
            } else {
                setReplies(response.data.comments);
                setReplyPage(1);
            }
            
            setHasMoreReplies(response.data.hasMore);
            if (!loadMore) {
                setShowReplies(true);
            }
        } catch (error) {
            console.error('Error loading replies:', error);
        } finally {
            setIsLoadingReplies(false);
        }
    };

    // Handle reply
    const handleReply = async (e) => {
        e.preventDefault();
        if (!replyText.trim()) return;

        try {
            const response = await api.post(`/comments/${comment._id}/reply`, {
                text: replyText,
                postId
            });
            
            setReplies(prev => [response.data, ...prev]);
            setReplyText('');
            setIsReplying(false);
            onUpdate && onUpdate();
        } catch (error) {
            console.error('Error replying to comment:', error);
        }
    };

    // Handle view replies
    const handleViewReplies = () => {
        if (replies.length === 0) {
            loadReplies();
        } else {
            setShowReplies(!showReplies);
        }
    };

    // Handle load more replies
    const handleLoadMoreReplies = () => {
        loadReplies(true);
    };

    // Cancel edit
    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditText(comment.text);
    };

    // Cancel reply
    const handleCancelReply = () => {
        setIsReplying(false);
        setReplyText('');
    };

    const isOwner = comment.user?._id === user.id || comment.user === user.id;
    const isLiked = likes.includes(user.id);
    const replyCount = comment.replyCount || replies.length;
    const canReply = depth < 3; // Limit nesting depth to 3 levels

    return (
        <div className={`comment-container ${isNested ? 'nested' : ''} ${depth > 0 ? `depth-${depth}` : ''}`}>
            {/* Comment Content */}
            <div className="comment-content-wrapper">
                {/* User Avatar */}
                <Link 
                    to={`/profile/${comment.user?._id || comment.user}`}
                    className="comment-avatar-link"
                >
                    <img 
                        src={comment.user?.profilePicture || '/default-avatar.png'} 
                        alt={comment.user?.username}
                        className="comment-avatar"
                        loading="lazy"
                    />
                </Link>

                {/* Comment Body */}
                <div className="comment-body">
                    {/* Comment Header */}
                    <div className="comment-header">
                        <div className="comment-user-info">
                            <Link 
                                to={`/profile/${comment.user?._id || comment.user}`}
                                className="comment-username"
                            >
                                {comment.user?.username || 'Unknown User'}
                            </Link>
                            {comment.user?.verified && (
                                <span className="verified-badge" title="Verified">✓</span>
                            )}
                            <span className="comment-timestamp">
                                {formatTimeAgo(comment.createdAt)}
                            </span>
                        </div>
                        
                        {isOwner && showActions && (
                            <div className="comment-owner-menu">
                                <button 
                                    className="comment-menu-btn"
                                    onClick={() => setIsEditing(true)}
                                    title="Edit comment"
                                >
                                    ✏️
                                </button>
                                <button 
                                    className="comment-menu-btn"
                                    onClick={handleDeleteComment}
                                    disabled={isDeleting}
                                    title="Delete comment"
                                >
                                    {isDeleting ? '🗑️⏳' : '🗑️'}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Comment Text */}
                    <div className="comment-text-container">
                        {isEditing ? (
                            <form onSubmit={handleEditComment} className="comment-edit-form">
                                <textarea
                                    value={editText}
                                    onChange={(e) => setEditText(e.target.value)}
                                    autoFocus
                                    maxLength={2000}
                                    rows={Math.min(Math.max(editText.length / 50, 1), 6)}
                                    className="comment-edit-input"
                                    placeholder="Edit your comment..."
                                />
                                <div className="comment-edit-actions">
                                    <button 
                                        type="submit" 
                                        className="save-edit-btn"
                                        disabled={!editText.trim() || editText === comment.text}
                                    >
                                        Save
                                    </button>
                                    <button 
                                        type="button" 
                                        onClick={handleCancelEdit}
                                        className="cancel-edit-btn"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <p className="comment-text">
                                {comment.text}
                            </p>
                        )}
                    </div>

                    {/* Comment Actions */}
                    {showActions && (
                        <div className="comment-actions">
                            <button 
                                onClick={handleLikeComment}
                                disabled={isLiking}
                                className={`like-btn ${isLiked ? 'liked' : ''}`}
                                title={isLiked ? 'Unlike' : 'Like'}
                            >
                                <span className="like-icon">
                                    {isLiked ? '❤️' : '🤍'}
                                </span>
                                {likes.length > 0 && (
                                    <span className="like-count">
                                        {formatNumber(likes.length)}
                                    </span>
                                )}
                            </button>

                            {canReply && (
                                <button 
                                    onClick={() => setIsReplying(!isReplying)}
                                    className="reply-btn"
                                >
                                    Reply
                                </button>
                            )}

                            {replyCount > 0 && (
                                <button 
                                    onClick={handleViewReplies}
                                    disabled={isLoadingReplies}
                                    className="view-replies-btn"
                                >
                                    {showReplies ? 'Hide' : 'View'} {replyCount} {replyCount === 1 ? 'reply' : 'replies'}
                                    {isLoadingReplies && '...'}
                                </button>
                            )}

                            <button 
                                className="more-options-btn"
                                title="More options"
                            >
                                •••
                            </button>
                        </div>
                    )}

                    {/* Reply Form */}
                    {isReplying && canReply && (
                        <form onSubmit={handleReply} className="reply-form">
                            <div className="reply-input-container">
                                <img 
                                    src={user.profilePicture || '/default-avatar.png'} 
                                    alt="Your profile"
                                    className="reply-avatar"
                                />
                                <div className="reply-input-wrapper">
                                    <input
                                        type="text"
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        placeholder="Write a reply..."
                                        className="reply-input"
                                        autoFocus
                                        maxLength={1000}
                                    />
                                    <div className="reply-actions">
                                        <button 
                                            type="submit" 
                                            disabled={!replyText.trim()}
                                            className="send-reply-btn"
                                        >
                                            Reply
                                        </button>
                                        <button 
                                            type="button" 
                                            onClick={handleCancelReply}
                                            className="cancel-reply-btn"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </form>
                    )}
                </div>
            </div>

            {/* Replies Section */}
            {showReplies && replies.length > 0 && (
                <div className="replies-section">
                    <div className="replies-indicator"></div>
                    {replies.map(reply => (
                        <Comment
                            key={reply._id}
                            comment={reply}
                            postId={postId}
                            onUpdate={() => {
                                onUpdate && onUpdate();
                                loadReplies();
                            }}
                            onDelete={(replyId) => {
                                setReplies(replies.filter(r => r._id !== replyId));
                                onUpdate && onUpdate();
                            }}
                            showActions={showActions}
                            isNested={true}
                            depth={depth + 1}
                        />
                    ))}
                    
                    {/* Load More Replies Button */}
                    {hasMoreReplies && (
                        <button 
                            onClick={handleLoadMoreReplies}
                            disabled={isLoadingReplies}
                            className="load-more-replies-btn"
                        >
                            {isLoadingReplies ? 'Loading...' : 'Load more replies'}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default Comment;