import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaBold, FaItalic, FaCode, FaHeading, FaListUl, FaHashtag } from 'react-icons/fa';

const RichEditor = ({ value, onChange, placeholder }) => {
    const editorRef = useRef(null);
    const [showToolbar, setShowToolbar] = useState(false);
    const [toolbarPos, setToolbarPos] = useState({ top: 0, left: 0 });

    const handleInput = () => {
        onChange(editorRef.current.innerHTML); // Changed to innerHTML to preserve basic formatting
    };

    const execCommand = (command, val = null) => {
        document.execCommand(command, false, val);
        editorRef.current.focus();
    };

    useEffect(() => {
        if (value === '' && editorRef.current) {
            editorRef.current.innerHTML = '';
        }
    }, [value]);

    const handleSelection = () => {
        const selection = window.getSelection();
        if (selection.toString().length > 0) {
            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();
            setToolbarPos({
                top: rect.top - 60 + window.scrollY,
                left: rect.left + rect.width / 2
            });
            setShowToolbar(true);
        } else {
            setShowToolbar(false);
        }
    };

    return (
        <div className="relative group min-h-[300px] flex flex-col">
            <div
                ref={editorRef}
                contentEditable
                onInput={handleInput}
                onMouseUp={handleSelection}
                onKeyUp={handleSelection}
                className="w-full p-10 bg-black border border-white/5 rounded-xl text-white text-lg font-bold tracking-tight focus:border-[#23A859]/30 transition-all outline-none min-h-[300px] italic leading-relaxed relative z-10"
            />
            {!value && (
                <div className="absolute top-10 left-10 text-gray-800 pointer-events-none text-lg font-black italic uppercase tracking-tighter opacity-100 group-focus-within:opacity-0 transition-opacity">
                    {placeholder}
                </div>
            )}

            <AnimatePresence>
                {showToolbar && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        style={{ top: toolbarPos.top, left: toolbarPos.left }}
                        className="fixed -translate-x-1/2 z-[250] flex bg-[#0a0a0a] border border-white/10 p-2 rounded-lg shadow-2xl backdrop-blur-xl gap-2"
                    >
                        <ToolbarButton icon={<FaBold />} onClick={() => execCommand('bold')} />
                        <ToolbarButton icon={<FaItalic />} onClick={() => execCommand('italic')} />
                        <ToolbarButton icon={<FaHeading />} onClick={() => execCommand('formatBlock', 'H2')} />
                        <ToolbarButton icon={<FaCode />} onClick={() => execCommand('formatBlock', 'PRE')} />
                        <ToolbarButton icon={<FaListUl />} onClick={() => execCommand('insertUnorderedList')} />
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-4 mt-6 px-4 pb-2 border-b border-white/5 overflow-x-auto no-scrollbar relative z-20">
                <StaticToolbarButton icon={<FaBold />} onClick={() => execCommand('bold')} label="BOLD" />
                <StaticToolbarButton icon={<FaItalic />} onClick={() => execCommand('italic')} label="ITALIC" />
                <StaticToolbarButton icon={<FaCode />} onClick={() => execCommand('formatBlock', 'PRE')} label="SNIPPET" />
                <StaticToolbarButton icon={<FaHashtag />} onClick={() => { }} label="SYNC TAG" />
            </div>
        </div>
    );
};

const ToolbarButton = ({ icon, onClick }) => (
    <button
        onMouseDown={(e) => {
            e.preventDefault();
            onClick();
        }}
        className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-[#23A859] hover:bg-white/5 rounded-md transition-all"
    >
        {icon}
    </button>
);

const StaticToolbarButton = ({ icon, onClick, label }) => (
    <button
        type="button"
        onMouseDown={(e) => {
            e.preventDefault();
            onClick();
        }}
        className="flex items-center gap-3 px-6 py-2 bg-white/[0.02] border border-white/5 rounded text-gray-600 hover:text-white hover:border-[#23A859]/30 hover:bg-[#23A859]/5 transition-all text-[9px] font-black uppercase tracking-[0.3em] whitespace-nowrap active:scale-95"
    >
        <span className="text-[#23A859]">{icon}</span> <span>{label}</span>
    </button>
);

export default RichEditor;
