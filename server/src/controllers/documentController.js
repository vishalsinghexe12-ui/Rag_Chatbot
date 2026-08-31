const documentService = require('../services/documentService');

const list = async (req, res, next) => {
  try {
    const { search, category, department, status, page, limit } = req.query;
    const result = await documentService.listDocuments({
      search,
      category,
      department,
      status,
      page,
      limit,
    });
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const document = await documentService.getDocumentById(req.params.id);
    res.status(200).json({
      success: true,
      data: { document },
    });
  } catch (error) {
    next(error);
  }
};

const upload = async (req, res, next) => {
  try {
    const { title, category, department } = req.body;
    const document = await documentService.uploadAndProcessDocument({
      file: req.file,
      title,
      category,
      department,
      userId: req.user._id,
    });
    res.status(201).json({
      success: true,
      message: 'Document uploaded. RAG ingestion initiated.',
      data: { document },
    });
  } catch (error) {
    next(error);
  }
};

const reprocess = async (req, res, next) => {
  try {
    const result = await documentService.reprocessDocument(req.params.id);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const { title, category, department } = req.body;
    const document = await documentService.updateDocumentMetadata(req.params.id, {
      title,
      category,
      department,
    });
    res.status(200).json({
      success: true,
      message: 'Document metadata updated.',
      data: { document },
    });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await documentService.deleteDocument(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Document and all corresponding vectors successfully deleted.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  list,
  getById,
  upload,
  reprocess,
  update,
  remove,
};
