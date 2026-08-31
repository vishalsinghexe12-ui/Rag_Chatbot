const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

/**
 * Clean and normalize extracted text
 */
const cleanText = (text) => {
  if (!text) return '';
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

/**
 * Extract text from supported file types (PDF, DOCX, TXT)
 * Returns array of { pageNumber: number, text: string }
 */
const extractTextFromFile = async (filePath, originalFileName) => {
  const ext = path.extname(originalFileName || filePath).toLowerCase();

  try {
    if (ext === '.pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      
      // Extract page by page if possible
      const pages = [];
      const renderPage = (pageData) => {
        return pageData.getTextContent().then((textContent) => {
          let lastY, text = '';
          for (let item of textContent.items) {
            if (lastY == item.transform[5] || !lastY) {
              text += item.str;
            } else {
              text += '\n' + item.str;
            }
            lastY = item.transform[5];
          }
          return text;
        });
      };

      const options = {
        pagerender: (pageData) => {
          return renderPage(pageData).then((text) => {
            pages.push({
              pageNumber: pageData.pageIndex + 1,
              text: cleanText(text),
            });
            return text;
          });
        },
      };

      const pdfData = await pdfParse(dataBuffer, options);

      // If pages array is populated, return it; otherwise fallback to single text block
      if (pages.length > 0) {
        return pages.filter(p => p.text.length > 0);
      }

      return [
        {
          pageNumber: 1,
          text: cleanText(pdfData.text),
        },
      ];
    } else if (ext === '.docx') {
      const result = await mammoth.extractRawText({ path: filePath });
      const fullText = cleanText(result.value);

      // Simulate pages for docx based on length or paragraph structure
      const paragraphs = fullText.split('\n\n');
      const pages = [];
      let currentPageText = '';
      let pageNum = 1;

      for (const para of paragraphs) {
        if ((currentPageText + para).length > 2000) {
          pages.push({ pageNumber: pageNum++, text: currentPageText.trim() });
          currentPageText = para + '\n\n';
        } else {
          currentPageText += para + '\n\n';
        }
      }

      if (currentPageText.trim()) {
        pages.push({ pageNumber: pageNum, text: currentPageText.trim() });
      }

      return pages.length > 0 ? pages : [{ pageNumber: 1, text: fullText }];
    } else if (ext === '.txt') {
      const rawText = fs.readFileSync(filePath, 'utf-8');
      const cleaned = cleanText(rawText);

      // Divide long TXT files into page units (~2000 chars per page)
      const pages = [];
      const chunkSize = 2000;
      let pageNum = 1;

      for (let i = 0; i < cleaned.length; i += chunkSize) {
        pages.push({
          pageNumber: pageNum++,
          text: cleaned.substring(i, i + chunkSize).trim(),
        });
      }

      return pages.length > 0 ? pages : [{ pageNumber: 1, text: cleaned }];
    } else {
      throw new Error(`Unsupported file extension: ${ext}`);
    }
  } catch (error) {
    console.error(`[TextExtractor] Extraction error for ${filePath}: ${error.message}`);
    throw error;
  }
};

module.exports = {
  extractTextFromFile,
  cleanText,
};
