const express = require('express');
const router = express.Router();
const { getCourses, getCourse, seedCourses, searchCourses, importPlaylist, autoBuildCourse } = require('../controllers/courses');
const { protect } = require('../middleware/auth');

router.get('/', getCourses);
router.get('/search', searchCourses);
router.get('/seed', seedCourses);
router.post('/seed', seedCourses);
router.get('/:id', getCourse);
router.post('/import-playlist', importPlaylist);
router.post('/auto-build', autoBuildCourse);

module.exports = router;
