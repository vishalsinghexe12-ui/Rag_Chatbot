const config = require('../config/env');

/**
 * Split text into overlapping chunks while preserving sentence/paragraph boundaries
 * @param {Array<{pageNumber: number, text: string}>} pages
 * @param {Object} options
 * @returns {Array<{chunkIndex: number, content: string, pageNumber: number}>}
 */
const chunkDocumentPages = (pages, options = {}) => {
  const chunkSize = options.chunkSize || config.chunkSize || 800;
  const chunkOverlap = options.chunkOverlap || config.chunkOverlap || 150;

  const chunks = [];
  let globalChunkIndex = 0;

  for (const page of pages) {
    const pageText = page.text.trim();
    if (!pageText) continue;

    // If page is smaller than chunkSize, take it directly
    if (pageText.length <= chunkSize) {
      chunks.push({
        chunkIndex: globalChunkIndex++,
        content: pageText,
        pageNumber: page.pageNumber,
      });
      continue;
    }

    // Split page text into sentences/paragraphs
    const sentences = pageText.match(/[^.!?\n]+[.!?\n]+/g) || [pageText];
    let currentChunk = '';

    for (let i = 0; i < sentences.length; i++) {
      const sentence = sentences[i].trim();
      if (!sentence) continue;

      if ((currentChunk + ' ' + sentence).length <= chunkSize) {
        currentChunk = currentChunk ? `${currentChunk} ${sentence}` : sentence;
      } else {
        if (currentChunk) {
          chunks.push({
            chunkIndex: globalChunkIndex++,
            content: currentChunk.trim(),
            pageNumber: page.pageNumber,
          });

          // Calculate overlap from end of current chunk
          const words = currentChunk.split(' ');
          const overlapWordCount = Math.max(1, Math.floor(chunkOverlap / 6));
          const overlapText = words.slice(-overlapWordCount).join(' ');

          currentChunk = `${overlapText} ${sentence}`;
        } else {
          // Single sentence is longer than chunkSize: slice it hard
          for (let j = 0; j < sentence.length; j += (chunkSize - chunkOverlap)) {
            const subChunk = sentence.substring(j, j + chunkSize).trim();
            if (subChunk) {
              chunks.push({
                chunkIndex: globalChunkIndex++,
                content: subChunk,
                pageNumber: page.pageNumber,
              });
            }
          }
          currentChunk = '';
        }
      }
    }

    if (currentChunk.trim()) {
      chunks.push({
        chunkIndex: globalChunkIndex++,
        content: currentChunk.trim(),
        pageNumber: page.pageNumber,
      });
    }
  }

  return chunks;
};

module.exports = {
  chunkDocumentPages,
};
