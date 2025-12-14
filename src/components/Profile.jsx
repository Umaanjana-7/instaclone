import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Post from './Post';

const Profile = () => {
    const { userId } = useParams();
    const { user: currentUser } = useAuth();
    const [profileUser, setProfileUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isFollowing, setIsFollowing] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, [userId]);

    const fetchProfile = async () => {
        try {
            const response = await api.get(`/users/profile/${userId}`);
            setProfileUser(response.data);
            setIsFollowing(response.data.followers.some(f => f._id === currentUser.id));
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFollow = async () => {
        try {
            if (isFollowing) {
                await api.post(`/users/unfollow/${userId}`);
            } else {
                await api.post(`/users/follow/${userId}`);
            }
            fetchProfile();
        } catch (error) {
            console.error('Error following user:', error);
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!profileUser) return <div>User not found</div>;

    return (
        <div className="profile">
            <div className="profile-header">
                <img 
                    src={profileUser.profilePicture || '/default-avatar.png'} 
                    alt={profileUser.username}
                    className="profile-avatar"
                />
                <div className="profile-info">
                    <h2>{profileUser.username}</h2>
                    <p>{profileUser.bio}</p>
                    <div className="profile-stats">
                        <span><strong>{profileUser.posts.length}</strong> posts</span>
                        <span><strong>{profileUser.followers.length}</strong> followers</span>
                        <span><strong>{profileUser.following.length}</strong> following</span>
                    </div>
                    {currentUser.id !== userId && (
                        <button onClick={handleFollow} className="follow-btn">
                            {isFollowing ? 'Unfollow' : 'Follow'}
                        </button>
                    )}
                </div>
            </div>

            <div className="profile-posts">
                <h3>Posts</h3>
                <div className="posts-grid">
                    {profileUser.posts.map(post => (
                        <Post key={post._id} post={post} />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Profile;