const Category = require('../models/categoryModel');
const Severity = require('../models/severityModel');
const DynamicField = require('../models/fieldModel');

const DEFAULT_CATEGORIES = [
  { name: 'Sunny / Heat', slug: 'sunny', color: 'amber', icon: 'sun', order: 1 },
  { name: 'Cloudy / Overcast', slug: 'cloudy', color: 'slate', icon: 'cloud', order: 2 },
  { name: 'Rainy / Monsoon', slug: 'rainy', color: 'sky', icon: 'cloud-rain', order: 3 },
  { name: 'Stormy / Severe', slug: 'stormy', color: 'rose', icon: 'cloud-lightning', order: 4 },
  { name: 'General / Other', slug: 'other', color: 'indigo', icon: 'sparkles', order: 5 },
];

const DEFAULT_SEVERITIES = [
  { name: 'Normal Update', slug: 'normal', color: 'emerald', order: 1 },
  { name: 'Advisory (Yellow)', slug: 'advisory', color: 'yellow', order: 2 },
  { name: 'Watch (Orange)', slug: 'watch', color: 'orange', order: 3 },
  { name: 'Severe Warning (Red)', slug: 'warning', color: 'red', order: 4 },
];

const DEFAULT_FIELDS = [
  {
    label: 'Advisory Title',
    key: 'title',
    type: 'text',
    placeholder: 'e.g., Jaipur District Thunderstorm Radar',
    required: false,
    showInCarousel: true,
    isActive: true,
    order: 1,
  },
  {
    label: 'District / Region',
    key: 'district',
    type: 'text',
    placeholder: 'e.g., Jaipur, Ajmer, Kota',
    required: false,
    showInCarousel: true,
    isActive: true,
    order: 2,
  },
  {
    label: 'Advisory Summary',
    key: 'summary',
    type: 'textarea',
    placeholder: 'Key weather observations or public instructions...',
    required: false,
    showInCarousel: true,
    isActive: true,
    order: 3,
  },
];

let seeded = false;

async function ensureDefaultsSeeded() {
  if (seeded) return;
  const [catCount, sevCount, fieldCount] = await Promise.all([
    Category.countDocuments(),
    Severity.countDocuments(),
    DynamicField.countDocuments(),
  ]);

  if (catCount === 0) await Category.insertMany(DEFAULT_CATEGORIES);
  if (sevCount === 0) await Severity.insertMany(DEFAULT_SEVERITIES);
  if (fieldCount === 0) await DynamicField.insertMany(DEFAULT_FIELDS);
  seeded = true;
}

function toSlug(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function toFieldKey(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

// Public config for live carousel, upload studio, and gallery
exports.getPublicConfig = async (req, res) => {
  try {
    await ensureDefaultsSeeded();
    const [categories, severities, fields] = await Promise.all([
      Category.find({ isActive: true }).sort({ order: 1, createdAt: 1 }),
      Severity.find({ isActive: true }).sort({ order: 1, createdAt: 1 }),
      DynamicField.find({ isActive: true }).sort({ order: 1, createdAt: 1 }),
    ]);

    return res.status(200).json({ categories, severities, fields });
  } catch (err) {
    console.error('Get public config error:', err);
    return res.status(500).json({ msg: 'Failed to load configuration' });
  }
};

// Full config (including inactive) for Admin / Managers
exports.getAllConfig = async (req, res) => {
  try {
    await ensureDefaultsSeeded();
    const [categories, severities, fields] = await Promise.all([
      Category.find().sort({ order: 1, createdAt: 1 }),
      Severity.find().sort({ order: 1, createdAt: 1 }),
      DynamicField.find().sort({ order: 1, createdAt: 1 }),
    ]);

    return res.status(200).json({ categories, severities, fields });
  } catch (err) {
    console.error('Get all config error:', err);
    return res.status(500).json({ msg: 'Failed to load configuration' });
  }
};

// --- Categories CRUD ---
exports.createCategory = async (req, res) => {
  try {
    const { name, slug, color, icon, description, isActive, order } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ msg: 'Category name is required' });
    }

    const finalSlug = toSlug(slug || name);
    if (!finalSlug) {
      return res.status(400).json({ msg: 'Valid category slug is required' });
    }

    const exists = await Category.findOne({ slug: finalSlug });
    if (exists) {
      return res.status(400).json({ msg: `Category "${finalSlug}" already exists` });
    }

    const count = await Category.countDocuments();
    const category = await Category.create({
      name: name.trim(),
      slug: finalSlug,
      color: color || 'sky',
      icon: icon || 'sparkles',
      description: description?.trim() || '',
      isActive: typeof isActive === 'boolean' ? isActive : true,
      order: typeof order === 'number' ? order : count + 1,
    });

    return res.status(201).json({ msg: 'Category created', category });
  } catch (err) {
    return res.status(500).json({ msg: err.message || 'Failed to create category' });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { name, color, icon, description, isActive, order } = req.body;
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ msg: 'Category not found' });

    if (name !== undefined && name.trim()) category.name = name.trim();
    if (color !== undefined) category.color = color;
    if (icon !== undefined) category.icon = icon;
    if (description !== undefined) category.description = description.trim();
    if (typeof isActive === 'boolean') category.isActive = isActive;
    if (typeof order === 'number') category.order = order;

    await category.save();
    return res.status(200).json({ msg: 'Category updated', category });
  } catch (err) {
    return res.status(500).json({ msg: err.message || 'Failed to update category' });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ msg: 'Category not found' });
    return res.status(200).json({ msg: 'Category deleted' });
  } catch (err) {
    return res.status(500).json({ msg: err.message || 'Failed to delete category' });
  }
};

// --- Severities CRUD ---
exports.createSeverity = async (req, res) => {
  try {
    const { name, slug, color, isActive, order } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ msg: 'Severity name is required' });
    }

    const finalSlug = toSlug(slug || name);
    if (!finalSlug) {
      return res.status(400).json({ msg: 'Valid severity slug is required' });
    }

    const exists = await Severity.findOne({ slug: finalSlug });
    if (exists) {
      return res.status(400).json({ msg: `Severity "${finalSlug}" already exists` });
    }

    const count = await Severity.countDocuments();
    const severity = await Severity.create({
      name: name.trim(),
      slug: finalSlug,
      color: color || 'emerald',
      isActive: typeof isActive === 'boolean' ? isActive : true,
      order: typeof order === 'number' ? order : count + 1,
    });

    return res.status(201).json({ msg: 'Severity level created', severity });
  } catch (err) {
    return res.status(500).json({ msg: err.message || 'Failed to create severity' });
  }
};

exports.updateSeverity = async (req, res) => {
  try {
    const { name, color, isActive, order } = req.body;
    const severity = await Severity.findById(req.params.id);
    if (!severity) return res.status(404).json({ msg: 'Severity not found' });

    if (name !== undefined && name.trim()) severity.name = name.trim();
    if (color !== undefined) severity.color = color;
    if (typeof isActive === 'boolean') severity.isActive = isActive;
    if (typeof order === 'number') severity.order = order;

    await severity.save();
    return res.status(200).json({ msg: 'Severity updated', severity });
  } catch (err) {
    return res.status(500).json({ msg: err.message || 'Failed to update severity' });
  }
};

exports.deleteSeverity = async (req, res) => {
  try {
    const severity = await Severity.findByIdAndDelete(req.params.id);
    if (!severity) return res.status(404).json({ msg: 'Severity not found' });
    return res.status(200).json({ msg: 'Severity deleted' });
  } catch (err) {
    return res.status(500).json({ msg: err.message || 'Failed to delete severity' });
  }
};

// --- Dynamic Fields CRUD ---
exports.createField = async (req, res) => {
  try {
    const {
      label,
      key,
      type,
      placeholder,
      options,
      required,
      showInCarousel,
      isActive,
      order,
    } = req.body;

    if (!label || !label.trim()) {
      return res.status(400).json({ msg: 'Field label is required' });
    }

    const finalKey = toFieldKey(key || label);
    if (!finalKey) {
      return res.status(400).json({ msg: 'Valid field key is required' });
    }

    const exists = await DynamicField.findOne({ key: finalKey });
    if (exists) {
      return res.status(400).json({ msg: `Field key "${finalKey}" already exists` });
    }

    const parsedOptions = Array.isArray(options)
      ? options.map((o) => String(o).trim()).filter(Boolean)
      : typeof options === 'string'
      ? options
          .split(',')
          .map((o) => o.trim())
          .filter(Boolean)
      : [];

    const count = await DynamicField.countDocuments();
    const field = await DynamicField.create({
      label: label.trim(),
      key: finalKey,
      type: type || 'text',
      placeholder: placeholder?.trim() || '',
      options: parsedOptions,
      required: Boolean(required),
      showInCarousel: showInCarousel !== undefined ? Boolean(showInCarousel) : true,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      order: typeof order === 'number' ? order : count + 1,
    });

    return res.status(201).json({ msg: 'Dynamic field created', field });
  } catch (err) {
    return res.status(500).json({ msg: err.message || 'Failed to create field' });
  }
};

exports.updateField = async (req, res) => {
  try {
    const {
      label,
      type,
      placeholder,
      options,
      required,
      showInCarousel,
      isActive,
      order,
    } = req.body;

    const field = await DynamicField.findById(req.params.id);
    if (!field) return res.status(404).json({ msg: 'Field not found' });

    if (label !== undefined && label.trim()) field.label = label.trim();
    if (type !== undefined) field.type = type;
    if (placeholder !== undefined) field.placeholder = placeholder.trim();
    if (options !== undefined) {
      field.options = Array.isArray(options)
        ? options.map((o) => String(o).trim()).filter(Boolean)
        : String(options)
            .split(',')
            .map((o) => o.trim())
            .filter(Boolean);
    }
    if (typeof required === 'boolean') field.required = required;
    if (typeof showInCarousel === 'boolean') field.showInCarousel = showInCarousel;
    if (typeof isActive === 'boolean') field.isActive = isActive;
    if (typeof order === 'number') field.order = order;

    await field.save();
    return res.status(200).json({ msg: 'Field updated', field });
  } catch (err) {
    return res.status(500).json({ msg: err.message || 'Failed to update field' });
  }
};

exports.deleteField = async (req, res) => {
  try {
    const field = await DynamicField.findByIdAndDelete(req.params.id);
    if (!field) return res.status(404).json({ msg: 'Field not found' });
    return res.status(200).json({ msg: 'Field deleted' });
  } catch (err) {
    return res.status(500).json({ msg: err.message || 'Failed to delete field' });
  }
};

exports.ensureDefaultsSeeded = ensureDefaultsSeeded;
