const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Quiz = require('../models/Quiz');

// Load env vars
// Assuming running from backend root: node src/scripts/seedQuizzes.js
dotenv.config({ path: path.join(__dirname, '../../.env') });


const quizzes = [
    {
        title: "JavaScript Basics: Variables and Data Types",
        topic: "JavaScript",
        difficulty: "beginner",
        questions: [
            { questionText: "Which keyword is used to declare a block-scoped variable?", options: ["var", "let", "global", "def"], correctAnswer: 1 },
            { questionText: "What is the data type of 'NaN'?", options: ["Number", "String", "Undefined", "Null"], correctAnswer: 0 },
            { questionText: "Which of the following is NOT a primitive data type?", options: ["String", "Object", "Boolean", "Symbol"], correctAnswer: 1 },
            { questionText: "What is the result of 2 + '2'?", options: ["4", "'22'", "NaN", "Error"], correctAnswer: 1 },
            { questionText: "How do you check the type of a variable?", options: ["typeof", "type", "checkType", "instanceof"], correctAnswer: 0 }
        ]
    },
    {
        title: "JavaScript Functions & Scope",
        topic: "JavaScript",
        difficulty: "intermediate",
        questions: [
            { questionText: "What is the output of `(function(){ return typeof arguments; })();`?", options: ["'object'", "'array'", "'arguments'", "'undefined'"], correctAnswer: 0 },
            { questionText: "Which concept allows inner functions to access outer scope variables?", options: ["Hoisting", "Closure", "Currying", "Recursion"], correctAnswer: 1 },
            { questionText: "What does `this` refer to in an arrow function?", options: ["Global object", "The object that called it", "Lexical scope", "undefined"], correctAnswer: 2 },
            { questionText: "What is the purpose of `bind()`?", options: ["Call a function immediately", "Create a new function with specific 'this'", "Delay execution", "None of above"], correctAnswer: 1 },
            { questionText: "Which method is used to remove the last element from an array?", options: ["shift()", "pop()", "slice()", "splice()"], correctAnswer: 1 }
        ]
    },
    {
        title: "React Fundamentals: Components & JSX",
        topic: "React",
        difficulty: "beginner",
        questions: [
            { questionText: "What is JSX?", options: ["A new HTML standard", "Syntax extension for JS", "A CSS preprocessor", "A database query language"], correctAnswer: 1 },
            { questionText: "What hook handles side effects?", options: ["useState", "useEffect", "useContext", "useReducer"], correctAnswer: 1 },
            { questionText: "How do you pass data to child components?", options: ["State", "Props", "Context", "Redux"], correctAnswer: 1 },
            { questionText: "Which method is required in a Class Component?", options: ["constructor", "render", "componentDidMount", "useState"], correctAnswer: 1 },
            { questionText: "Can React components return multiple elements without a wrapper?", options: ["Yes, using Fragments", "No", "Only Strings", "Yes, always"], correctAnswer: 0 }
        ]
    },
    {
        title: "React Hooks Deep Dive",
        topic: "React",
        difficulty: "intermediate",
        questions: [
            { questionText: "What is the second argument of `useEffect`?", options: ["Callback function", "Dependency array", "Cleanup function", "Initial state"], correctAnswer: 1 },
            { questionText: "Which hook computes a memoized value?", options: ["useCallback", "useMemo", "useRef", "useReducer"], correctAnswer: 1 },
            { questionText: "What does `useRef` return?", options: ["Current state", "A mutable object with .current", "DOM node", "Previous state"], correctAnswer: 1 },
            { questionText: "When does `useLayoutEffect` run?", options: ["After paint", "Before paint (synchronously)", "During render", "On unmount"], correctAnswer: 1 },
            { questionText: "Which hook is an alternative to `useState` for complex state logic?", options: ["useReducer", "useContext", "useMemo", "useEffect"], correctAnswer: 0 }
        ]
    },
    {
        title: "Node.js Core Concepts",
        topic: "Node.js",
        difficulty: "beginner",
        questions: [
            { questionText: "Is Node.js single-threaded?", options: ["Yes", "No", "Only on Windows", "Depends on version"], correctAnswer: 0 },
            { questionText: "What is the global object in Node.js?", options: ["window", "global", "process", "document"], correctAnswer: 1 },
            { questionText: "Which module handles file operations?", options: ["http", "fs", "path", "os"], correctAnswer: 1 },
            { questionText: "What does `npm` stand for?", options: ["Node Package Manager", "New Project Maker", "Node Project Manager", "None"], correctAnswer: 0 },
            { questionText: "How do you export a module?", options: ["export default", "module.exports", "exports.module", "return module"], correctAnswer: 1 }
        ]
    },
    {
        title: "Node.js Architecture & Patterns",
        topic: "Node.js",
        difficulty: "advanced",
        questions: [
            { questionText: "What component manages the Event Loop?", options: ["V8 Engine", "libuv", "npm", "Cluster module"], correctAnswer: 1 },
            { questionText: "Which method reads a file non-blockingly?", options: ["fs.readFileSync", "fs.readFile", "fs.read", "fs.open"], correctAnswer: 1 },
            { questionText: "What is a Stream in Node.js?", options: ["A continuous flow of data", "A database connection", "A callback function", "An array"], correctAnswer: 0 },
            { questionText: "Which middleware is used for parsing JSON bodies in Express?", options: ["body-parser", "express.json()", "multer", "cors"], correctAnswer: 1 },
            { questionText: "How do you maximize CPU core usage in Node?", options: ["Threads", "Cluster module", "Promises", "Async/Await"], correctAnswer: 1 }
        ]
    },
    {
        title: "HTML5 & Semantic Web",
        topic: "HTML/CSS",
        difficulty: "beginner",
        questions: [
            { questionText: "Which tag represents the navigation links?", options: ["<nav>", "<header>", "<section>", "<div>"], correctAnswer: 0 },
            { questionText: "What is the correct doctype for HTML5?", options: ["<!DOCTYPE html>", "<!DOCTYPE HTML5>", "<html5>", "<!DOCTYPE public>"], correctAnswer: 0 },
            { questionText: "Which attribute opens a link in a new tab?", options: ["target='_new'", "target='_blank'", "href='new'", "rel='external'"], correctAnswer: 1 },
            { questionText: "What is the semantic tag for sidebar content?", options: ["<aside>", "<section>", "<article>", "<footer>"], correctAnswer: 0 },
            { questionText: "Which input type allows multiple file selection?", options: ["type='file'", "type='file' multiple", "type='files'", "type='multi'"], correctAnswer: 1 }
        ]
    },
    {
        title: "Modern CSS & Layouts",
        topic: "HTML/CSS",
        difficulty: "intermediate",
        questions: [
            { questionText: "Which property controls the stacking order of elements?", options: ["z-index", "stack-order", "position", "display"], correctAnswer: 0 },
            { questionText: "In Flexbox, how do you align items vertically?", options: ["justify-content", "align-items", "flex-direction", "align-content"], correctAnswer: 1 },
            { questionText: "Which unit is relative to the root font size?", options: ["em", "rem", "vh", "px"], correctAnswer: 1 },
            { questionText: "What is the default `position` value?", options: ["relative", "absolute", "static", "fixed"], correctAnswer: 2 },
            { questionText: "How do you make a Grid item span 2 columns?", options: ["grid-column: span 2", "grid-span: 2", "col-span: 2", "grid-width: 2"], correctAnswer: 0 }
        ]
    },
    {
        title: "System Design: Scalability",
        topic: "System Design",
        difficulty: "advanced",
        questions: [
            { questionText: "What does horizontal scaling mean?", options: ["Adding more power to a machine", "Adding more machines", "Deleting old data", "Optimizing code"], correctAnswer: 1 },
            { questionText: "Which pattern is used to handle high read traffic?", options: ["Sharding", "Cache-aside", "Master-Slave Replication", "Rate Limiting"], correctAnswer: 2 },
            { questionText: "What is a Content Delivery Network (CDN) used for?", options: ["Database backups", "Serving static assets quickly", "Load balancing API requests", "Data encryption"], correctAnswer: 1 },
            { questionText: "CAP Theorem states you can only have 2 of 3. Which is NOT one?", options: ["Consistency", "Availability", "Performance", "Partition Tolerance"], correctAnswer: 2 },
            { questionText: "Which database type is best for unstructured data?", options: ["Relational (SQL)", "NoSQL", "Graph", "In-memory"], correctAnswer: 1 }
        ]
    },
    {
        title: "Clean Code & Best Practices",
        topic: "Clean Code",
        difficulty: "intermediate",
        questions: [
            { questionText: "What does DRY stand for?", options: ["Don't Repeat Yourself", "Do Repeat Yourself", "Data Redundancy Yield", "Don't Return Yield"], correctAnswer: 0 },
            { questionText: "Functions should do...", options: ["Many things", "One thing well", "Everything", "Nothing"], correctAnswer: 1 },
            { questionText: "Meaningful variable names help with...", options: ["Performance", "Readability", "Compilation speed", "Security"], correctAnswer: 1 },
            { questionText: "What is 'Code Smell'?", options: ["Bad comments", "A surface indication of deeper problem", "Syntax error", "Compilation warning"], correctAnswer: 1 },
            { questionText: "Why is refactoring important?", options: ["Add new features", "Improve structure without changing behavior", "Fix bugs", "Write less code"], correctAnswer: 1 }
        ]
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected...');

        await Quiz.deleteMany();
        console.log('Old quizzes cleared.');

        await Quiz.insertMany(quizzes);
        console.log('New quizzes seeded successfully!');

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedDB();
