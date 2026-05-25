export const EMBEDDING_DIMENSIONS = 384;

function tokenize(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9./%+-]+/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1);
}

function hashToken(token) {
  let hash = 2166136261;
  for (let index = 0; index < token.length; index += 1) {
    hash ^= token.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function addFeature(vector, feature, weight) {
  const hash = hashToken(feature);
  const index = hash % EMBEDDING_DIMENSIONS;
  const sign = hash & 1 ? 1 : -1;
  vector[index] += sign * weight;
}

export function embedText(text) {
  const vector = new Array(EMBEDDING_DIMENSIONS).fill(0);
  const words = tokenize(text);

  words.forEach((word) => {
    addFeature(vector, word, 1);
    if (word.length > 4) {
      for (let index = 0; index <= word.length - 3; index += 1) {
        addFeature(vector, `tri:${word.slice(index, index + 3)}`, 0.18);
      }
    }
  });

  for (let index = 0; index < words.length - 1; index += 1) {
    addFeature(vector, `bi:${words[index]}_${words[index + 1]}`, 0.55);
  }

  const length = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => Number((value / length).toFixed(6)));
}
