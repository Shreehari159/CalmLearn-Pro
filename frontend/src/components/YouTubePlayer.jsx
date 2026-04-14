import React, { useEffect, useRef } from 'react';

const YouTubePlayer = ({ videoId, onComplete }) => {
    const playerRef = useRef(null);

    useEffect(() => {
        // Load YouTube IFrame API
        if (!window.YT) {
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
        }

        let player;
        const onPlayerReady = (event) => {
            // Player is ready
        };

        const onPlayerStateChange = (event) => {
            // YT.PlayerState.ENDED is 0
            if (event.data === 0 && onComplete) {
                onComplete();
            }
        };

        const initPlayer = () => {
            player = new window.YT.Player('youtube-player', {
                height: '100%',
                width: '100%',
                videoId: videoId,
                playerVars: {
                    autoplay: 0,
                    modestbranding: 1,
                    rel: 0
                },
                events: {
                    onReady: onPlayerReady,
                    onStateChange: onPlayerStateChange
                }
            });
            playerRef.current = player;
        };

        if (window.YT && window.YT.Player) {
            initPlayer();
        } else {
            window.onYouTubeIframeAPIReady = initPlayer;
        }

        return () => {
            if (playerRef.current) {
                playerRef.current.destroy();
            }
        };
    }, [videoId]);

    return (
        <div className="aspect-video w-full rounded-2xl overflow-hidden glass-premium glow-primary">
            <div id="youtube-player" className="w-full h-full"></div>
        </div>
    );
};

export default YouTubePlayer;
