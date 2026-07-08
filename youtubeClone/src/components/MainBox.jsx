import React, { useEffect, useState, useCallback } from "react";
import Style from "../css/MainBox.module.css";
import TagsBar from "./TagsBar";

// Formatting Utilities
const formatDuration = (duration) => {
  if (!duration) return "";
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return "";
  const hours = parseInt(match[1] || 0);
  const minutes = parseInt(match[2] || 0);
  const seconds = parseInt(match[3] || 0);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

const formatViews = (views) => {
  if (!views) return "No views";
  const num = parseInt(views);
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1).replace(/\.0$/, '')}M views`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}K views`;
  }
  return `${num} views`;
};

const timeAgo = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);
  
  let interval = Math.floor(seconds / 31536000);
  if (interval >= 1) return `${interval} year${interval > 1 ? 's' : ''} ago`;
  interval = Math.floor(seconds / 2592000);
  if (interval >= 1) return `${interval} month${interval > 1 ? 's' : ''} ago`;
  interval = Math.floor(seconds / 604800);
  if (interval >= 1) return `${interval} week${interval > 1 ? 's' : ''} ago`;
  interval = Math.floor(seconds / 86400);
  if (interval >= 1) return `${interval} day${interval > 1 ? 's' : ''} ago`;
  interval = Math.floor(seconds / 3600);
  if (interval >= 1) return `${interval} hour${interval > 1 ? 's' : ''} ago`;
  interval = Math.floor(seconds / 60);
  if (interval >= 1) return `${interval} minute${interval > 1 ? 's' : ''} ago`;
  return "just now";
};

const MainBox = ({ searchQuery, activeCategory, setActiveCategory, setSelectedVideo, sidebarOpen }) => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchVideoData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
      let videoList = [];

      // Determine search query: either the custom typed search or active tags category
      const activeSearch = searchQuery || (activeCategory !== 'All' && activeCategory !== 'Trending' ? activeCategory : '');

      if (activeSearch) {
        // Step 1: Query YouTube Search endpoint to get Video IDs
        const searchParams = {
          part: "snippet",
          maxResults: 30,
          q: activeSearch,
          type: "video",
          key: apiKey
        };
        const searchRes = await fetch(
          `https://www.googleapis.com/youtube/v3/search?${new URLSearchParams(searchParams)}`
        );
        const searchData = await searchRes.json();
        
        if (searchData.error) {
          throw new Error(searchData.error.message);
        }

        const videoIds = (searchData.items || [])
          .map(item => item.id?.videoId)
          .filter(Boolean);

        if (videoIds.length > 0) {
          // Step 2: Fetch detailed metrics (statistics and contentDetails) for search results
          const detailParams = {
            part: "snippet,contentDetails,statistics",
            id: videoIds.join(','),
            key: apiKey
          };
          const detailRes = await fetch(
            `https://www.googleapis.com/youtube/v3/videos?${new URLSearchParams(detailParams)}`
          );
          const detailData = await detailRes.json();
          videoList = detailData.items || [];
        }
      } else {
        // Fetch Popular / Trending Feed
        const params = {
          part: "snippet,contentDetails,statistics",
          chart: "mostPopular",
          maxResults: 30,
          regionCode: "IN",
          key: apiKey,
        };
        const res = await fetch(
          `https://www.googleapis.com/youtube/v3/videos?${new URLSearchParams(params)}`
        );
        const data = await res.json();
        if (data.error) {
          throw new Error(data.error.message);
        }
        videoList = data.items || [];
      }

      setVideos(videoList);
    } catch (err) {
      console.error("Failed to fetch YouTube data:", err);
      setError(err.message || "An error occurred while loading videos.");
    } finally {
      setLoading(false);
    }
  }, [searchQuery, activeCategory]);

  useEffect(() => {
    fetchVideoData();
  }, [fetchVideoData]);

  // Layout adjusts based on Sidebar state
  const mainClass = `${Style.mainContainer} ${sidebarOpen ? Style.sidebarExpanded : Style.sidebarCollapsed}`;

  return (
    <div className={mainClass}>
      <TagsBar activeCategory={activeCategory} setActiveCategory={setActiveCategory} />
      
      {error && (
        <div className={Style.errorBox}>
          <p>⚠️ Error: {error}</p>
          <button onClick={fetchVideoData} className={Style.retryBtn}>Retry</button>
        </div>
      )}

      <main className={Style.mainGrid}>
        {loading ? (
          // Display modern skeletons during load
          Array.from({ length: 12 }).map((_, idx) => (
            <div key={idx} className={Style.skeletonCard}>
              <div className={Style.skeletonThumbnail} />
              <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                <div className={Style.skeletonAvatar} />
                <div style={{ flex: 1 }}>
                  <div className={Style.skeletonTitle} />
                  <div className={Style.skeletonText} />
                </div>
              </div>
            </div>
          ))
        ) : (
          videos.map((video) => {
            const thumbnail = video.snippet.thumbnails?.maxres?.url || 
                              video.snippet.thumbnails?.high?.url || 
                              video.snippet.thumbnails?.medium?.url;
            
            // Format parameters
            const viewCount = video.statistics?.viewCount;
            const duration = video.contentDetails?.duration;
            const channelLetter = video.snippet.channelTitle ? video.snippet.channelTitle.charAt(0).toUpperCase() : '?';

            return (
              <article
                key={video.id}
                onClick={() => setSelectedVideo(video)}
                className={Style.card}
              >
                <div className={Style.thumbnailWrapper}>
                  <img
                    src={thumbnail}
                    alt={video.snippet.title}
                    loading="lazy"
                  />
                  {duration && (
                    <span className={Style.durationBadge}>
                      {formatDuration(duration)}
                    </span>
                  )}
                </div>

                <div className={Style.cardDetails}>
                  <div className={Style.channelAvatar}>
                    <span>{channelLetter}</span>
                  </div>
                  <div className={Style.videoMetadata}>
                    <h2 className={Style.videoTitle} title={video.snippet.title}>
                      {video.snippet.title}
                    </h2>
                    <h3 className={Style.channelName}>
                      {video.snippet.channelTitle}
                    </h3>
                    <div className={Style.viewStats}>
                      <span>{formatViews(viewCount)}</span>
                      <span className={Style.dotDivider}>•</span>
                      <span>{timeAgo(video.snippet.publishedAt)}</span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </main>

      {!loading && videos.length === 0 && !error && (
        <div className={Style.emptyBox}>
          <p>No videos found. Try searching for something else!</p>
        </div>
      )}
    </div>
  );
};

export default MainBox;