// Where each project of the compiler repository lives, relative to its root (the folder that contains Web/).
// The compiler repository uses a flat layout: every project lives in a folder named after it at the root.
// Update this table if a project moves.
export const PROJECT_DIRS = {
  'YotsubaShader.Compiler.Library': 'YotsubaShader.Compiler.Library',
  'YotsubaShader.Compiler.CLI': 'YotsubaShader.Compiler.CLI',
  'YotsubaShader.Compiler.SpirV': 'YotsubaShader.Compiler.SpirV',
  'YotsubaShader.Roslyn': 'YotsubaShader.Roslyn',
  'YotsubaShader.IDE.Analyzer': 'YotsubaShader.IDE.Analyzer',
  'YotsubaShader.IR': 'YotsubaShader.IR',
  'YotsubaShader.Language': 'YotsubaShader.Language',
  'YotsubaShader.Concepts': 'YotsubaShader.Concepts',
  'YotsubaShader.GlslSyntax': 'YotsubaShader.GlslSyntax',
  'YotsubaShader.HlslSyntax': 'YotsubaShader.HlslSyntax',
  'YotsubaShader.MslSyntax': 'YotsubaShader.MslSyntax',
  'YotsubaShader.SpirvSyntax': 'YotsubaShader.SpirvSyntax',
  'YotsubaShader.WgslSyntax': 'YotsubaShader.WgslSyntax',
  'YotsubaShader.Extensions': 'YotsubaShader.Extensions',
  'YotsubaShader.Generator': 'YotsubaShader.Generator',
  'YotsubaShader.Example': 'YotsubaShader.Example',
};

/** 'YotsubaShader.IR/Intermediate/Shader.cs' -> 'YotsubaShader.IR/Intermediate/Shader.cs' */
export function repoPath(file) {
  const [project, ...rest] = file.split('/');
  return [PROJECT_DIRS[project] ?? project, ...rest].join('/');
}
