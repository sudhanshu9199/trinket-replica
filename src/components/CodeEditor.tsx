import React, { useRef, useEffect, useState } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';
import { setupMonacoProviders } from '../services/suggestions';

interface CodeEditorProps {
  code: string;
  onChange: (value: string) => void;
  onCursorChange?: (lineNumber: number) => void;
  highlightLine?: number;
  onRunShortcut?: () => void;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  code,
  onChange,
  onCursorChange,
  highlightLine,
  onRunShortcut
}) => {
  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof Monaco | null>(null);
  const decorationsRef = useRef<string[]>([]);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // Register 2026 IntelliSense & Inline suggestions
    setupMonacoProviders(monaco);

    // Track cursor movements to update next line suggestion context
    editor.onDidChangeCursorPosition((e) => {
      if (onCursorChange) {
        onCursorChange(e.position.lineNumber);
      }
    });

    // Add keyboard shortcut for Run (Ctrl + Enter / Cmd + Enter)
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      if (onRunShortcut) {
        onRunShortcut();
      }
    });
  };

  // Line highlighting when stepping through code in debugger
  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return;
    const editor = editorRef.current;
    const monaco = monacoRef.current;

    if (highlightLine && highlightLine > 0) {
      decorationsRef.current = editor.deltaDecorations(decorationsRef.current, [
        {
          range: new monaco.Range(highlightLine, 1, highlightLine, 1),
          options: {
            isWholeLine: true,
            className: 'bg-emerald-500/20 border-l-4 border-emerald-400',
            glyphMarginClassName: 'text-emerald-400'
          }
        }
      ]);
      editor.revealLineInCenterIfOutsideViewport(highlightLine);
    } else {
      decorationsRef.current = editor.deltaDecorations(decorationsRef.current, []);
    }
  }, [highlightLine]);

  return (
    <div className="w-full h-full min-h-[240px] relative overflow-hidden bg-slate-950 flex flex-col">
      <Editor
        height="100%"
        defaultLanguage="python"
        theme="vs-dark"
        value={code}
        onChange={(value) => onChange(value || '')}
        onMount={handleEditorDidMount}
        options={{
          fontSize: isMobile ? 13 : 14,
          fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
          fontLigatures: true,
          lineHeight: isMobile ? 20 : 22,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 4,
          insertSpaces: true,
          wordWrap: isMobile ? 'on' : 'off',
          folding: !isMobile,
          lineNumbersMinChars: isMobile ? 3 : 4,
          glyphMargin: false,
          suggestOnTriggerCharacters: true,
          quickSuggestions: { other: true, comments: false, strings: true },
          wordBasedSuggestions: 'allDocuments',
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          smoothScrolling: true,
          padding: { top: 10, bottom: 10 },
          lineNumbers: 'on',
          renderLineHighlight: 'all',
          bracketPairColorization: { enabled: true },
          guides: { bracketPairs: true, indentation: true },
          inlineSuggest: { enabled: true }
        }}
      />
    </div>
  );
};
