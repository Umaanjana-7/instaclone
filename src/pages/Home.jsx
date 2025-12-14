import React, { useState, useEffect } from 'react';
// import Feed from '../components/Feed';
import CreatePost from '../components/CreatePost';
import Navbar from '../components/Navbar';

const Home = () => {
    const [refreshFeed, setRefreshFeed] = useState(false);

    return (
        <div className="home">
            <Navbar />
            <div className="home-content">
                <div className="main-feed">
                    <CreatePost onPostCreated={() => setRefreshFeed(!refreshFeed)} />
                    <Feed key={refreshFeed} />
                </div>
            </div>
        </div>
    );
};

export default Home;