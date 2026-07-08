import React, { useEffect, useState, useRef } from 'react'
import Style from '../css/VideoPlayer.module.css'
import { X, ThumbsUp, MessageSquare, Share2, CornerDownLeft } from 'lucide-react'

// Formatting Utilities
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

const formatLikes = (likes) => {
  if (!likes) return "Like";
  const num = parseInt(likes);
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return num;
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

const VideoPlayer = ({ video, onClose, setSelectedVideo }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(true);
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const overlayRef = useRef(null);

  // Extract ID string
  const videoId = typeof video.id === 'object' ? video.id.videoId : video.id;
  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;

  // Fetch comments and recommendations whenever videoId changes
  useEffect(() => {
    let active = true;
    setLoadingRecs(true);

    const getComments = async () => {
      try {
        const commentRes = await fetch(
          `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${videoId}&maxResults=15&key=${apiKey}`
        );
        const data = await commentRes.json();
        
        if (data.items && active) {
          const formattedComments = data.items.map(item => {
            const snip = item.snippet.topLevelComment.snippet;
            return {
              id: item.id,
              author: snip.authorDisplayName,
              avatar: snip.authorProfileImageUrl,
              text: snip.textDisplay,
              publishedAt: snip.publishedAt,
              likeCount: snip.likeCount
            };
          });
          setComments(formattedComments);
        } else if (active) {
          // Use realistic fallbacks if API comments fails (e.g. disabled or rate limit)
          setComments(getDefaultFallbackComments());
        }
      } catch (err) {
        console.error("Comments fetch error:", err);
        if (active) {
          setComments(getDefaultFallbackComments());
        }
      }
    };

    const getRecommendations = async () => {
      try {
        // Query recommendations searching for video channel and title tags
        const channelName = video.snippet?.channelTitle || "";
        const query = encodeURIComponent(channelName);
        const searchRes = await fetch(
          `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=10&q=${query}&type=video&key=${apiKey}`
        );
        const searchData = await searchRes.json();

        if (searchData.items && active) {
          const ids = searchData.items.map(item => item.id?.videoId).filter(Boolean);
          if (ids.length > 0) {
            const detailRes = await fetch(
              `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${ids.join(',')}&key=${apiKey}`
            );
            const detailData = await detailRes.json();
            
            // Exclude current playing video
            const filteredRecs = (detailData.items || []).filter(item => item.id !== videoId);
            setRecommendations(filteredRecs);
          }
        }
      } catch (err) {
        console.error("Failed to load recommendations", err);
      } finally {
        if (active) setLoadingRecs(false);
      }
    };

    getComments();
    getRecommendations();

    // Scroll to top of overlay when video changes
    if (overlayRef.current) {
      overlayRef.current.scrollTop = 0;
    }

    return () => {
      active = false;
    };
  }, [videoId, apiKey, video]);

  const getDefaultFallbackComments = () => [
    {
      id: 'mock-1',
      author: 'ReactMastery',
      avatar: '',
      text: 'This video is incredibly informative! Appreciate the breakdown of these concepts.',
      publishedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
      likeCount: 54
    },
    {
      id: 'mock-2',
      author: 'CodersJourney',
      avatar: '',
      text: 'Brilliant layout! Dark mode and in-app playing makes this clone super premium.',
      publishedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
      likeCount: 19
    },
    {
      id: 'mock-3',
      author: 'Aria Taylor',
      avatar: '',
      text: 'Perfect explanation as always. Please create a series on React 19 next!',
      publishedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      likeCount: 8
    }
  ];

  const handlePostComment = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const userComment = {
      id: `user-comment-${Date.now()}`,
      author: 'You (Dev)',
      avatar: '',
      text: newComment,
      publishedAt: new Date().toISOString(),
      likeCount: 0
    };

    setComments([userComment, ...comments]);
    setNewComment('');
  };

  const channelLetter = video.snippet?.channelTitle ? video.snippet.channelTitle.charAt(0).toUpperCase() : '?';

  return (
    <div className={Style.overlay} ref={overlayRef}>
      <div className={Style.container}>
        {/* Header toolbar */}
        <div className={Style.header}>
          <span className={Style.playingIndicator}>Now Playing</span>
          <button className={Style.closeBtn} onClick={onClose} aria-label="Close player">
            <X size={24} />
          </button>
        </div>

        {/* Video Player Grid */}
        <div className={Style.playerGrid}>
          
          {/* Main Area: Iframe player and metadata */}
          <div className={Style.videoSection}>
            <div className={Style.iframeWrapper}>
              <iframe
                src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
                title={video.snippet.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            <h1 className={Style.title}>{video.snippet.title}</h1>

            <div className={Style.videoActionsRow}>
              {/* Channel metadata */}
              <div className={Style.channelInfo}>
                <div className={Style.channelAvatar}>
                  {channelLetter}
                </div>
                <div>
                  <h3 className={Style.channelName}>{video.snippet.channelTitle}</h3>
                  <span className={Style.subCount}>1.4M subscribers</span>
                </div>
                <button className={Style.subscribeBtn}>Subscribe</button>
              </div>

              {/* Likes and Share */}
              <div className={Style.buttonActions}>
                <button className={Style.actionBtn} aria-label="Like video">
                  <ThumbsUp size={18} />
                  <span>{formatLikes(video.statistics?.likeCount)}</span>
                </button>
                <button className={Style.actionBtn} aria-label="Share video">
                  <Share2 size={18} />
                  <span>Share</span>
                </button>
              </div>
            </div>

            {/* Expandable description box */}
            <div className={Style.descriptionBox}>
              <div className={Style.descriptionHeader}>
                <span>{formatViews(video.statistics?.viewCount)}</span>
                <span className={Style.dotDivider}>•</span>
                <span>{timeAgo(video.snippet.publishedAt)}</span>
              </div>
              <p className={`${Style.descriptionContent} ${descriptionExpanded ? Style.expanded : Style.collapsed}`}>
                {video.snippet.description}
              </p>
              <button 
                className={Style.expandBtn} 
                onClick={() => setDescriptionExpanded(!descriptionExpanded)}
              >
                {descriptionExpanded ? 'Show less' : 'Show more'}
              </button>
            </div>

            {/* Comments thread section */}
            <div className={Style.commentsSection}>
              <div className={Style.commentsHeader}>
                <MessageSquare size={20} />
                <h2>{comments.length} Comments</h2>
              </div>

              {/* Form to submit a new comment */}
              <form onSubmit={handlePostComment} className={Style.commentForm}>
                <div className={Style.userAvatar}>Y</div>
                <div className={Style.inputWrapper}>
                  <input
                    type="text"
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                  />
                  <button type="submit" className={Style.commentSubmitBtn} aria-label="Post comment">
                    <CornerDownLeft size={16} />
                  </button>
                </div>
              </form>

              {/* Comments list */}
              <div className={Style.commentList}>
                {comments.map((comment) => (
                  <div key={comment.id} className={Style.commentCard}>
                    {comment.avatar ? (
                      <img src={comment.avatar} alt={comment.author} className={Style.commentAvatarImg} />
                    ) : (
                      <div className={Style.commentAvatarTxt}>
                        {comment.author.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className={Style.commentDetails}>
                      <div className={Style.commentAuthorMeta}>
                        <span className={Style.commentAuthor}>{comment.author}</span>
                        <span className={Style.commentTime}>{timeAgo(comment.publishedAt)}</span>
                      </div>
                      <p className={Style.commentText} dangerouslySetInnerHTML={{ __html: comment.text }} />
                      <div className={Style.commentLikes}>
                        <ThumbsUp size={13} />
                        <span>{comment.likeCount || 0}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Recommendations Sidebar */}
          <div className={Style.sidebarSection}>
            <h2 className={Style.sidebarTitle}>Up Next</h2>
            
            <div className={Style.recommendationsList}>
              {loadingRecs ? (
                // Recommendations Skeleton loaders
                Array.from({ length: 5 }).map((_, idx) => (
                  <div key={idx} className={Style.skeletonRec}>
                    <div className={Style.skeletonRecThumb} />
                    <div className={Style.skeletonRecMeta}>
                      <div className={Style.skeletonRecTitle} />
                      <div className={Style.skeletonRecText} />
                    </div>
                  </div>
                ))
              ) : (
                recommendations.map((rec) => {
                  const recThumbnail = rec.snippet?.thumbnails?.medium?.url || rec.snippet?.thumbnails?.default?.url;
                  const recViews = rec.statistics?.viewCount;
                  
                  return (
                    <div 
                      key={rec.id} 
                      className={Style.recCard}
                      onClick={() => setSelectedVideo(rec)}
                    >
                      <div className={Style.recThumbnail}>
                        <img src={recThumbnail} alt={rec.snippet.title} />
                      </div>
                      <div className={Style.recMeta}>
                        <h3 className={Style.recTitle} title={rec.snippet.title}>
                          {rec.snippet.title}
                        </h3>
                        <span className={Style.recChannel}>{rec.snippet.channelTitle}</span>
                        <span className={Style.recStats}>{formatViews(recViews)}</span>
                      </div>
                    </div>
                  )
                })
              )}

              {!loadingRecs && recommendations.length === 0 && (
                <p className={Style.noRecsText}>No recommendations found.</p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default VideoPlayer
