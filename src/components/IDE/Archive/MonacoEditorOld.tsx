// MonacoEditor.tsx - VS Code editor component for Mission Control
// Created by Milo Hoffman - August 21, 2025

import React, { useState, useRef } from 'react';
import Editor from '@monaco-editor/react';

interface MonacoEditorProps {
  isExpanded: boolean;
  onToggle: () => void;
}

const MonacoEditor: React.FC<MonacoEditorProps> = ({ isExpanded, onToggle }) => {
  const [fileName, setFileName] = useState<string>('untitled.js');
  const [code, setCode] = useState<string>('// Welcome to Mission Control IDE\n// Start coding or open a file...\n');
  const [language, setLanguage] = useState<string>('javascript');
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const editorRef = useRef<any>(null);

  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor;
  };

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      setCode(value);
      setIsDirty(true);
    }
  };

  const handleSave = () => {
    console.log('💾 Saving file:', fileName);
    console.log('Content:', code);
    setIsDirty(false);
    // TODO: Phase 2 Sprint 2 - Integrate with GitHub API
  };

  const handleFileOpen = () => {
    // Placeholder for file open dialog
    const mockFile = {
      name: 'example.ts',
      content: `interface Agent {\n  id: string;\n  name: string;\n  role: string;\n  model: string;\n}\n\n// Mission Control Agent Definition`,
      language: 'typescript'
    };
    
    setFileName(mockFile.name);
    setCode(mockFile.content);
    setLanguage(mockFile.language);
    setIsDirty(false);
  };

  const detectLanguage = (filename: string): string => {
    const extension = filename.split('.').pop()?.toLowerCase();
    const languageMap: { [key: string]: string } = {
      'js': 'javascript',
      'jsx': 'javascript',
      'ts': 'typescript',
      'tsx': 'typescript',
      'py': 'python',
      'html': 'html',
      'css': 'css',
      'json': 'json',
      'md': 'markdown'
    };
    return languageMap[extension || ''] || 'javascript';
  };

  if (!isExpanded) {
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-2">
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-between text-gray-400 hover:text-blue-400 transition-colors"
        >
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            <span className="text-sm">Code Editor</span>
          </div>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg overflow-hidden">
      {/* Editor Toolbar */}
      <div className="bg-gray-800 px-3 py-2 flex items-center justify-between border-b border-gray-700">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggle}
            className="text-gray-400 hover:text-gray-300"
            title="Collapse Editor"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7-7-7 7" />
            </svg>
          </button>
          
          <button
            onClick={handleFileOpen}
            className="text-gray-400 hover:text-blue-400 transition-colors"
            title="Open File"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </button>
          
          <span className="text-sm text-gray-300 font-mono">
            {fileName}
            {isDirty && <span className="text-yellow-400 ml-1">●</span>}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">{language}</span>
          
          <button
            onClick={handleSave}
            className={`px-3 py-1 text-xs rounded transition-colors ${
              isDirty 
                ? 'bg-blue-600 text-white hover:bg-blue-700' 
                : 'bg-gray-700 text-gray-500 cursor-not-allowed'
            }`}
            disabled={!isDirty}
          >
            Save
          </button>
        </div>
      </div>

      {/* Monaco Editor */}
      <div style={{ height: '400px' }}>
        <Editor
          height="100%"
          language={language}
          value={code}
          theme="vs-dark"
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            wordWrap: 'on',
            automaticLayout: true,
            scrollBeyondLastLine: false,
            renderWhitespace: 'selection',
            tabSize: 2,
          }}
        />
      </div>
    </div>
  );
};

export default MonacoEditor;
