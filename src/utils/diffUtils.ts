import { diffWordsWithSpace } from 'diff';
import type { Change } from 'diff';

// Word-level / Token-level diff utility for visual comparison

export interface DiffPart {
  type: 'unchanged' | 'removed' | 'added';
  value: string;
}

/**
 * Computes high-precision word/token-level diff between original and modified text.
 * Uses Myers' algorithm via 'diff' package, preserving spaces and punctuation.
 * Ensures that only the exact erroneous/modified words have strikethrough (red)
 * or additions (sky blue), without whole paragraphs or subjects being struck through.
 */
export function computeWordDiff(original: string, modified: string): DiffPart[] {
  if (!original && !modified) return [];
  if (!original) return [{ type: 'added', value: modified }];
  if (!modified) return [{ type: 'removed', value: original }];

  // Normalize line endings to avoid spurious differences across platforms (\r\n -> \n)
  const normOriginal = original.replace(/\r\n/g, '\n');
  const normModified = modified.replace(/\r\n/g, '\n');

  if (normOriginal === normModified) {
    return [{ type: 'unchanged', value: original }];
  }

  const changes: Change[] = diffWordsWithSpace(normOriginal, normModified);

  const rawParts: DiffPart[] = changes.map((c) => ({
    type: c.added ? 'added' : c.removed ? 'removed' : 'unchanged',
    value: c.value,
  }));

  // Coalesce adjacent parts with the same type
  const merged: DiffPart[] = [];
  for (const part of rawParts) {
    if (merged.length > 0 && merged[merged.length - 1].type === part.type) {
      merged[merged.length - 1].value += part.value;
    } else {
      merged.push({ ...part });
    }
  }

  return merged;
}

