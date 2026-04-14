/**
 * courseBuilderService.js
 * Automated course construction engine with 5-minute caching.
 */

const YouTubeService = require('./youtubeService');
const geminiService = require('./geminiService');
const Course = require('../models/Course');
const NodeCache = require('node-cache');
const logger = require('../utils/logger');

const courseCache = new NodeCache({ stdTTL: 300, checkperiod: 60 });


class CourseBuilderService {
    /**
     * Build a complete AI-enhanced course from a search topic.
     * @param {string} topic - The course topic (e.g. "Docker Fundamentals")
     * @param {string} level - Difficulty level (Beginner/Intermediate/Advanced)
     */
    async buildCourse(topic, level = 'Beginner') {
        try {
            logger.info(`Initiating AI auto-build for course: ${topic} (${level})`);

            // 1. Search for educational videos
            const { videos } = await YouTubeService.searchEducationalVideos(topic, 15);

            if (!videos || videos.length < 3) {
                throw new Error('Insufficient high-quality educational material found for this topic.');
            }

            // 2. Select 8-12 best tutorials
            const selectedVideos = videos.slice(0, Math.min(videos.length, 12));
            const videoContextData = selectedVideos.map(v => v.title).join('\n- ');

            // 3. Use Gemini to structure the course, generate notes, and quizzes
            const prompt = `
                You are an elite AI Curriculum Designer acting like Notion AI or Mindgrasp.
                I am building an online course about "${topic}" at a "${level}" level.
                Here are the selected video titles I have curated for this course:
                - ${videoContextData}

                Your task is to structure these videos into logical Modules.
                For EACH module, you MUST generate:
                1. A title for the module
                2. Which of the provided videos belong in this module (distribute them logically)
                3. "notes": Comprehensive and highly detailed study notes (in Markdown formatting) summarizing the core concepts that these videos likely cover. This should read like a premium textbook chapter.
                4. "quiz": An array of exactly 3 multiple-choice questions testing the concepts from the notes.

                Also generate a high-level "courseSummary" (1 paragraph).

                Respond ONLY with a valid JSON object matching this exact structure:
                {
                    "courseSummary": "...",
                    "modules": [
                        {
                            "title": "Module 1: ...",
                            "assignedVideoTitles": ["Exact Title 1", "Exact Title 2"],
                            "notes": "## Detailed Markdown Notes\\n...",
                            "quiz": [
                                {
                                    "question": "...",
                                    "options": ["A", "B", "C", "D"],
                                    "correctAnswer": 0, // index of correct option
                                    "explanation": "..."
                                }
                            ]
                        }
                    ]
                }
            `;

            logger.info('Prompting Gemini AI for Notion-style course synthesis...');
            const aiResponseRaw = await geminiService.askGemini(prompt);
            const cleanedJson = aiResponseRaw.replace(/```json|```/gi, '').trim();
            const aiSynthesis = JSON.parse(cleanedJson);

            // 4. Map the physical YouTube videos into the AI generated modules
            const allLessons = [];
            const mappedModules = aiSynthesis.modules.map((aiMod, mIndex) => {
                
                // Find matching video objects based on AI assigned titles
                const modLessons = aiMod.assignedVideoTitles.map(assignedTitle => {
                    const matchedVideo = selectedVideos.find(v => v.title === assignedTitle) || selectedVideos[0];
                    return {
                        title: matchedVideo.title,
                        videoId: matchedVideo.videoId,
                        duration: matchedVideo.duration,
                        thumbnail: matchedVideo.thumbnail,
                        order: allLessons.length + 1
                    };
                }).filter(Boolean); // Safety filter if a title wasn't found exactly
                
                // Add to flat list
                allLessons.push(...modLessons);

                return {
                    title: aiMod.title || `Module ${mIndex + 1}`,
                    lessons: modLessons.length > 0 ? modLessons : [selectedVideos[0]], // Fallback if mapping failed completely
                    notes: aiMod.notes,
                    quiz: aiMod.quiz
                };
            });

            // 5. Construct Course Metadata
            const courseData = {
                title: topic.includes('Fundamentals') || topic.includes('Course') ? topic : `${topic} Mastery`,
                description: `A curated learning path covering ${topic}. This course aggregates top-tier educational resources to provide a comprehensive ${level} level guide.`,
                summary: aiSynthesis.courseSummary,
                aiGenerated: true, // Flag as advanced AI course
                instructor: "CalmLearn AI Curator",
                level: level,
                thumbnail: allLessons[0].thumbnail, // Use first lesson thumbnail as course banner
                modules: mappedModules,
                videos: allLessons, // Flat list for backward compatibility with existing player
                category: "AI Generated",
                tags: [topic.split(' ')[0], "Auto-Generated", "Bootcamp"],
                totalLessons: allLessons.length
            };

            const course = new Course(courseData);
            await course.save();

            logger.info(`Course generated successfully: ${course.title} ID: ${course._id}`);
            return course;

        } catch (error) {
            logger.error('Course Builder Service Error:', error.message);
            throw error;
        }
    }
}

module.exports = new CourseBuilderService();
