import { asyncHandler } from '../utils/asyncHandler.js';
import { created, ok } from '../utils/apiResponse.js';

export function crudController(Model, options = {}) {
  return {
    list: asyncHandler(async (req, res) => {
      const page = Math.max(Number(req.query.page || 1), 1);
      const limit = Math.min(Math.max(Number(req.query.limit || 10), 1), 100);
      const search = req.query.search?.trim();
      const filter = options.filter ? options.filter(req) : {};

      if (search && options.searchFields?.length) {
        filter.$or = options.searchFields.map((field) => ({ [field]: new RegExp(search, 'i') }));
      }

      const [items, total] = await Promise.all([
        Model.find(filter)
          .populate(options.populate || '')
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit),
        Model.countDocuments(filter)
      ]);

      ok(res, { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } });
    }),

    get: asyncHandler(async (req, res) => {
      const item = await Model.findById(req.params.id).populate(options.populate || '');
      if (!item) return res.status(404).json({ success: false, message: 'Record not found' });
      ok(res, item);
    }),

    create: asyncHandler(async (req, res) => {
      const item = await Model.create(req.body);
      created(res, item);
    }),

    update: asyncHandler(async (req, res) => {
      const item = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ success: false, message: 'Record not found' });
      ok(res, item, 'Updated');
    }),

    remove: asyncHandler(async (req, res) => {
      const item = await Model.findByIdAndDelete(req.params.id);
      if (!item) return res.status(404).json({ success: false, message: 'Record not found' });
      ok(res, item, 'Deleted');
    })
  };
}

