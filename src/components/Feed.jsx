import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Post from './Post';
// import './Feed.css';

const Feed = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Fetch posts for feed
    const fetchFeed = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
                setPage(1);
            } else {
                setLoading(true);
            }

            const response = await api.get(`/feed?page=${page}&limit=10`);
            
            if (isRefresh || page === 1) {
                setPosts(response.data);
            } else {
                setPosts(prev => [...prev, ...response.data]);
            }
            
            setHasMore(response.data.length === 10); // Assuming 10 posts per page
            setError(null);
        } catch (err) {
            console.error('Error fetching feed:', err);
            setError('Failed to load feed. Please try again.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Initial fetch
    useEffect(() => {
        fetchFeed();
    }, [page]);

    // Refresh feed
    const handleRefresh = () => {
        fetchFeed(true);
    };

    // Load more posts
    const handleLoadMore = () => {
        if (hasMore && !loading) {
            setPage(prev => prev + 1);
        }
    };

    // Handle post updates (like/comment)
    const handlePostUpdate = (updatedPostId) => {
        // You can implement specific post update logic here
        // For now, we'll refresh the whole feed
        handleRefresh();
    };

    // Show empty state if user doesn't follow anyone
    const showEmptyState = !loading && posts.length === 0;

    if (loading && !refreshing) {
        return (
            <div className="feed-loading">
                <div className="loading-spinner"></div>
                <p>Loading your feed...</p>
            </div>
        );
    }

    if (error && posts.length === 0) {
        return (
            <div className="feed-error">
                <p>{error}</p>
                <button onClick={handleRefresh} className="retry-btn">
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="feed-container">
            {/* Feed Header */}
            <div className="feed-header">
                <h2>Instagram Feed</h2>
                <button 
                    onClick={handleRefresh}
                    disabled={refreshing}
                    className="refresh-btn"
                >
                    {refreshing ? 'Refreshing...' : '🔄 Refresh'}
                </button>
            </div>

            {/* Stories Section (Optional Instagram-like feature) */}
            <div className="stories-section">
                <div className="story-item">
                    <div className="story-avatar add-story">
                        +
                    </div>
                    <span>Your Story</span>
                </div>
                {/* You can map through stories here if you implement stories feature */}
            </div>

            {/* Posts Feed */}
            <div className="posts-feed">
                {showEmptyState ? (
                    <div className="empty-feed">
                        <div className="empty-icon">📷</div>
                        <h3>Your feed is empty</h3>
                        <p>Follow some users to see their posts here!</p>
                        <Link to="/explore" className="explore-link">
                            Discover People
                        </Link>
                    </div>
                ) : (
                    <>
                        {posts.map(post => (
                            <Post 
                                key={post._id} 
                                post={post} 
                                onUpdate={() => handlePostUpdate(post._id)}
                            />
                        ))}
                        
                        {/* Load More Button */}
                        {hasMore && posts.length > 0 && (
                            <div className="load-more-container">
                                <button 
                                    onClick={handleLoadMore}
                                    disabled={loading}
                                    className="load-more-btn"
                                >
                                    {loading ? 'Loading...' : 'Load More Posts'}
                                </button>
                            </div>
                        )}
                        
                        {/* End of Feed Message */}
                        {!hasMore && posts.length > 0 && (
                            <div className="end-of-feed">
                                <p>You've seen all posts for now! ✨</p>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Suggested Users (Optional) */}
            {posts.length > 0 && (
                <div className="suggested-users">
                    <h3>Suggested for you</h3>
                    <div className="suggested-list">
                        {/* You can fetch and display suggested users here */}
                        <div className="suggested-user">
                            <div className="suggested-avatar"></div>
                            <div className="suggested-info">
                                <span className="suggested-username">johndoe</span>
                                <button className="follow-suggested-btn">Follow</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Feed;