const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const axios = require('axios');
const Course = require('../models/Course');
const youtubeService = require('../services/youtubeService');
const connectDB = require('../config/db');

// Load env vars
dotenv.config({ path: path.join(__dirname, '../../.env') });

const importPlaylist = async (playlistId) => {
    try {
        await connectDB();

        console.log(`Fetching playlist ${playlistId}...`);
        const ytVideos = await youtubeService.getPlaylistVideos(playlistId);

        if (!ytVideos || ytVideos.length === 0) {
            console.error('No videos found in the playlist');
            process.exit(1);
        }

        // Check if course already exists
        let course = await Course.findOne({ playlistId });
        if (course) {
            console.log('Course already exists. Updating...');
            course.videos = ytVideos.map(v => ({
                title: v.title,
                videoId: v.videoId,
                thumbnail: v.thumbnail,
                duration: '0:00'
            }));
            await course.save();
        } else {
            console.log('Creating new course...');
            course = await Course.create({
                title: ytVideos[0].title,
                description: 'Imported from YouTube Playlist',
                instructor: 'YouTube Instructor',
                playlistId,
                thumbnail: ytVideos[0].thumbnail,
                level: 'Beginner',
                videos: ytVideos.map(v => ({
                    title: v.title,
                    videoId: v.videoId,
                    thumbnail: v.thumbnail,
                    duration: '0:00'
                }))
            });
        }

        console.log('Course imported successfully:', course.title);
        process.exit(0);
    } catch (err) {
        console.error('Error importing playlist:', err.message);
        process.exit(1);
    }
};

const playlistId = process.argv[2];

if (!playlistId) {
    console.log('Usage: node scripts/importPlaylist.js <PLAYLIST_ID>');
    process.exit(1);
}

importPlaylist(playlistId);
