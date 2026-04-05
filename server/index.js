import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = 3001;

const uploadsDir = path.join(__dirname, 'uploads');
const wardrobeFile = path.join(__dirname, 'wardrobe.json');

if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
if (!fs.existsSync(wardrobeFile)) fs.writeFileSync(wardrobeFile, '[]');

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  },
});

const readWardrobe = () => JSON.parse(fs.readFileSync(wardrobeFile, 'utf-8'));
const writeWardrobe = (data) => fs.writeFileSync(wardrobeFile, JSON.stringify(data, null, 2));

// GET /api/wardrobe
app.get('/api/wardrobe', (req, res) => {
  res.json(readWardrobe());
});

// POST /api/wardrobe
app.post('/api/wardrobe', upload.single('image'), async (req, res) => {
  const { name, category } = req.body;
  if (!name || !category) {
    return res.status(400).json({ error: 'name and category are required' });
  }

  // Detect color from image using Claude vision
  let detectedColor = null;
  if (req.file) {
    try {
      const client = new Anthropic();
      const imageBuffer = fs.readFileSync(req.file.path);
      const base64Image = imageBuffer.toString('base64');

      const colorResponse = await client.messages.create({
        model: 'claude-opus-4-6',
        max_tokens: 100,
        messages: [{
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: req.file.mimetype, data: base64Image },
            },
            {
              type: 'text',
              text: 'Describe the dominant color(s) of this garment in 2–5 words. Be specific and descriptive (e.g. "navy blue", "cream white", "forest green with white print"). Reply with the color description only — no other text.',
            },
          ],
        }],
      });

      detectedColor = colorResponse.content.find((b) => b.type === 'text')?.text?.trim() ?? null;
    } catch (err) {
      console.warn('Color detection failed:', err.message);
    }
  }

  const wardrobe = readWardrobe();
  const item = {
    id: Date.now().toString(),
    name,
    category,
    color: detectedColor,
    imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
    createdAt: new Date().toISOString(),
  };

  wardrobe.push(item);
  writeWardrobe(wardrobe);
  res.status(201).json(item);
});

// DELETE /api/wardrobe/:id
app.delete('/api/wardrobe/:id', (req, res) => {
  const wardrobe = readWardrobe();
  const item = wardrobe.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });

  if (item.imageUrl) {
    const imgPath = path.join(__dirname, item.imageUrl);
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
  }

  const updated = wardrobe.filter((i) => i.id !== req.params.id);
  writeWardrobe(updated);
  res.json({ success: true });
});

// POST /api/generate-outfits
app.post('/api/generate-outfits', async (req, res) => {
  const { wardrobe, context } = req.body;
  if (!wardrobe || wardrobe.length === 0) {
    return res.status(400).json({ error: 'Wardrobe is empty. Add some clothing items first.' });
  }

  const client = new Anthropic();

  const wardrobeList = wardrobe
    .map((item) => `- ${item.name} (${item.category}${item.color ? `, color: ${item.color}` : ''})`)
    .join('\n');

  const contextSection = context
    ? `\nContext for these outfits:
- Weather: ${context.weather || 'not specified'}
- Occasion: ${context.occasion || 'casual'}
- Time of day: ${context.timeOfDay || 'not specified'}

Factor this context into every suggestion: choose fabrics and layers appropriate for the weather, formality suitable for the occasion, and styling that fits the time of day.\n`
    : '';

  const prompt = `You are a professional fashion stylist with expertise in color theory and coordination. Here is a wardrobe with colors detected by computer vision:

${wardrobeList}
${contextSection}
Suggest exactly 5 outfit combinations using only items from the wardrobe above. Prioritize color harmony and suitability for the context above. Return ONLY a valid JSON array — no markdown, no explanation, no extra text. Use this exact structure:

[
  {
    "name": "Outfit name",
    "items": ["exact item name from wardrobe", "exact item name from wardrobe"],
    "styleNote": "A 1-2 sentence description covering color harmony and why it suits the occasion/weather"
  }
]`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-0',
      max_tokens: 2048,
      system: 'You are a fashion stylist. Respond with valid JSON only — no markdown fences, no explanation text.',
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content.find((b) => b.type === 'text')?.text ?? '[]';

    let outfits;
    try {
      outfits = JSON.parse(text);
    } catch {
      // Strip markdown fences if present
      const cleaned = text.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
      outfits = JSON.parse(cleaned);
    }

    res.json(outfits);
  } catch (error) {
    console.error('Error generating outfits:', error.message);
    const msg = error.status === 401
      ? 'Invalid API key. Set ANTHROPIC_API_KEY in your .env file.'
      : error.message || 'Failed to generate outfits.';
    res.status(500).json({ error: msg });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
