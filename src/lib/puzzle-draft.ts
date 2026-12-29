type PuzzleDraft = { text: string; prefix: string }

export function choosePuzzlePrompt(current: PuzzleDraft, prompt: string): PuzzleDraft {
  const prefix = prompt + "\n"
  return { prefix, text: prefix + current.text.slice(current.prefix.length) }
}

export function editPuzzleClue(current: PuzzleDraft, text: string): PuzzleDraft {
  return { text, prefix: text.startsWith(current.prefix) ? current.prefix : "" }
}
