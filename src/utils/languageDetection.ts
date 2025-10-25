/**
 * Language detection based on file extensions
 */

export const languageMap: { [key: string]: string } = {
  js: 'javascript',
  jsx: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  py: 'python',
  rb: 'ruby',
  java: 'java',
  c: 'c',
  cpp: 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  h: 'c',
  hpp: 'cpp',
  cs: 'csharp',
  php: 'php',
  go: 'go',
  rs: 'rust',
  swift: 'swift',
  kt: 'kotlin',
  dart: 'dart',
  html: 'html',
  css: 'css',
  scss: 'scss',
  sass: 'sass',
  json: 'json',
  xml: 'xml',
  yaml: 'yaml',
  yml: 'yaml',
  md: 'markdown',
  sh: 'bash',
  bash: 'bash',
  zsh: 'bash',
  sql: 'sql',
  r: 'r',
  m: 'objective-c',
  mm: 'objective-cpp',
};

/**
 * Detect language from filename
 */
export function detectLanguage(filename: string): string {
  const extension = filename.split('.').pop()?.toLowerCase();
  if (!extension) return 'text';
  return languageMap[extension] || 'text';
}

/**
 * Get syntax highlighting colors for language
 */
export function getLanguageColors(language: string) {
  // This would integrate with Tree-sitter or another syntax highlighter
  // For now, return default colors
  return {
    keyword: '#AD3DA4',
    string: '#D12F1B',
    number: '#272AD8',
    comment: '#5D6C79',
    function: '#4B21B0',
    variable: '#000000',
    type: '#0F68A0',
    operator: '#000000',
  };
}
