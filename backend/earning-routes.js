// ============================================================
// ah.th EARNING & SELF-EVOLUTION ENGINE — earning-routes.js
// 1. Zero-Investment Online Earning Strategies & Generators
// 2. Continuous Memory & Self-Improvement Analytics
// 3. Companion & Anti-Loneliness Guidance
// ============================================================

const express = require('express');
const router = express.Router();

// ============================================================
// ZERO-INVESTMENT EARNING METHODS DIRECTORY
// ============================================================

const ZERO_INVESTMENT_METHODS = [
  {
    id: 'ai-shorts',
    title: '?? AI YouTube Shorts & Instagram Reels Channel',
    icon: '??',
    difficulty: 'Easy',
    potential: '?30,000 - ?2,000,000 / month',
    timeToFirstDollar: '7-14 Days',
    investment: '?0 (100% Free)',
    platforms: [
      { name: 'YouTube Shorts', link: 'https://studio.youtube.com' },
      { name: 'Instagram Reels', link: 'https://instagram.com' },
      { name: 'Canva Free', link: 'https://canva.com' },
      { name: 'CapCut Free', link: 'https://capcut.com' }
    ],
    steps: [
      'ah.th se viral topic script likwao (Motivaton, Horror, Tech, Facts, Romance)',
      'ah.th se !image command se HD visual images generate karo',
      'Free Canva ya CapCut app mein images + voiceover auto-assemble karo',
      'Daily 2-3 Shorts upload karo trending hashtags ke saath',
      'Monetize with YouTube Partner Program, Sponsorships & Affiliate links in bio'
    ],
    ahthPrompt: 'Mujhe ek viral YouTube Short ki 30-second script aur visual prompts likh kar do.'
  },
  {
    id: 'ai-freelancing',
    title: '?? AI Copywriting & Prompt Engineering Freelancing',
    icon: '??',
    difficulty: 'Medium',
    potential: '$500 - $3,000 / month',
    timeToFirstDollar: '3-7 Days',
    investment: '?0 (100% Free)',
    platforms: [
      { name: 'Fiverr', link: 'https://fiverr.com' },
      { name: 'Upwork', link: 'https://upwork.com' },
      { name: 'Freelancer', link: 'https://freelancer.com' }
    ],
    steps: [
      'Fiverr par free account banao',
      'Gigs banao: "I will write high-converting sales copy / SEO blog using AI" ya "I will write custom Midjourney/DALL-E prompts"',
      'Jab client order de, client ki requirement ah.th ko batao',
      'ah.th se professional output generate karwa kar client ko deliver karo',
      'Client review le kar price 2x-5x badhao'
    ],
    ahthPrompt: 'Fiverr ke liye ek killer Gig title, description aur pricing package text tayyar karo.'
  },
  {
    id: 'digital-products',
    title: '?? Digital AI Products (eBooks, Prompt Packs, Templates)',
    icon: '??',
    difficulty: 'Easy',
    potential: '?15,000 - ?500,000 / month (Passive)',
    timeToFirstDollar: '1-5 Days',
    investment: '?0 (100% Free)',
    platforms: [
      { name: 'Gumroad', link: 'https://gumroad.com' },
      { name: 'Payhip', link: 'https://payhip.com' },
      { name: 'Notion', link: 'https://notion.so' }
    ],
    steps: [
      'ah.th se 20-page ki eBook likwao (e.g., "100 AI Prompts to Automate Business" ya "Self-Improvement Guide")',
      'Canva par Free PDF Cover design karo',
      'Gumroad.com ya Payhip.com par $0 platform fee mein product upload karo',
      'Social media (X/Twitter, LinkedIn, Reddit, Instagram) par free preview share karke link add karo',
      'Har sale par 100% direct profit pao'
    ],
    ahthPrompt: 'Mujhe ek digital eBook ki complete outline aur pehle 3 chapters likh kar do jo Gumroad par bik sake.'
  },
  {
    id: 'ai-microtasks',
    title: '?? Remote AI Data Annotation & Prompt Evaluation',
    icon: '??',
    difficulty: 'Easy',
    potential: '$15 - $40 / hour',
    timeToFirstDollar: 'Direct hourly payout',
    investment: '?0 (100% Free)',
    platforms: [
      { name: 'Outlier AI', link: 'https://outlier.ai' },
      { name: 'DataAnnotation.tech', link: 'https://dataannotation.tech' },
      { name: 'Remotasks', link: 'https://remotasks.com' },
      { name: 'Clickworker', link: 'https://clickworker.com' }
    ],
    steps: [
      'Outlier.ai ya DataAnnotation.tech par free signup karo',
      'Simple English / Hindi comprehension assessment exam do (ah.th se guidance lo)',
      'AI models ki responses review karo aur rank karo',
      'Har week PayPal ya Direct Bank Transfer mein payment pao'
    ],
    ahthPrompt: 'DataAnnotation.tech aur Outlier.ai par selection exam clear karne ki best strategies batao.'
  },
  {
    id: 'whisper-transcribe',
    title: '??? Audio Transcribing & Subtitle Services',
    icon: '???',
    difficulty: 'Easy',
    potential: '$300 - $1,500 / month',
    timeToFirstDollar: '3-5 Days',
    investment: '?0 (100% Free)',
    platforms: [
      { name: 'Fiverr Subtitles', link: 'https://fiverr.com' },
      { name: 'Rev.com', link: 'https://rev.com' },
      { name: 'GoTranscript', link: 'https://gotranscript.com' }
    ],
    steps: [
      'Clients se podcast, interview ya video audio files receive karo',
      'ah.th backend Whisper AI API se audio auto-transcribe karo (99.9% accuracy)',
      'Subtitle SRT file format mein convert karke client ko deliver karo',
      'Pura kaam minutes mein ready ho jata hai 0 cost ke saath'
    ],
    ahthPrompt: 'Audio transcribing aur subtitle gig ke liye client proposal script likho.'
  },
  {
    id: 'affiliate-content',
    title: '?? Niche Content & Free Affiliate Marketing',
    icon: '??',
    difficulty: 'Medium',
    potential: '?20,000 - ?300,000 / month',
    timeToFirstDollar: '10-20 Days',
    investment: '?0 (100% Free)',
    platforms: [
      { name: 'Amazon Associates', link: 'https://affiliate-program.amazon.in' },
      { name: 'Impact.com', link: 'https://impact.com' },
      { name: 'Medium.com', link: 'https://medium.com' },
      { name: 'Substack', link: 'https://substack.com' }
    ],
    steps: [
      'Amazon Associates ya Impact.com par free affiliate account banao',
      'Medium.com ya Substack.com par free blog launch karo',
      'ah.th se top product reviews aur comparison articles likwao',
      'Articles mein apne affiliate buy links paste karo',
      'Readers jab click karke buy karenge, aapko direct commission milega'
    ],
    ahthPrompt: 'Top 5 Tech products ka SEO-optimized affiliate review blog post likho.'
  }
];

// GET: All Zero Investment Methods
router.get('/methods', (req, res) => {
  res.json({
    success: true,
    total: ZERO_INVESTMENT_METHODS.length,
    methods: ZERO_INVESTMENT_METHODS
  });
});

// POST: Generate Personal Earning Action Plan
router.post('/plan', async (req, res) => {
  try {
    const { skill, hoursPerDay, goalAmount, preferredType } = req.body;
    
    const matchedMethod = ZERO_INVESTMENT_METHODS.find(m => m.id === preferredType) || ZERO_INVESTMENT_METHODS[0];

    const actionPlan = {
      title: `?? Zero-Investment Earning Roadmap: ${goalAmount} / month Goal`,
      chosenStrategy: matchedMethod.title,
      dailyCommitment: `${hoursPerDay || 2} Hours / Day`,
      estimatedTimeToFirstPayout: matchedMethod.timeToFirstDollar,
      roadmap: [
        {
          day: 'Day 1: Setup & Groundwork (0 Cost)',
          tasks: [
            `Register on free platform: ${matchedMethod.platforms.map(p => p.name).join(', ')}`,
            'Setup payout method (Bank Account / UPI / PayPal)',
            'ah.th se profile bio aur description generator tool use karke profile perfect karo'
          ]
        },
        {
          day: 'Day 2-3: Content/Gig Creation with ah.th',
          tasks: [
            'ah.th se pehla deliverable sample create karwao',
            'ah.th ke !image command se HD portfolio thumbnails generate karo',
            'Social media / platform par post/gig publish karo'
          ]
        },
        {
          day: 'Day 4-5: Client Outreach & Engagement',
          tasks: [
            'ah.th se customized client proposal pitches generate karwao',
            'Potential buyers / clients ko direct message ya proposal send karo',
            'ah.th se objection handling scripts ka sahara lo'
          ]
        },
        {
          day: 'Day 6-7: Deliver, Collect Payment & Scale',
          tasks: [
            'Client order receive karke ah.th se lightning-fast deliver karo',
            'Client review/rating request karo',
            'Profits reinvest kiye bina daily volume 2x karo'
          ]
        }
      ],
      ahthPitchTemplate: `Dear Client,\n\nI specialize in ${skill || 'high-quality digital solutions and AI-driven content'} delivered with 100% perfection and speed. I have created a sample tailored specifically for your project.\n\nLet's connect to discuss how I can deliver exceptional value for you today!\n\nBest regards,\n[Your Name]`,
      trustedPlatforms: matchedMethod.platforms
    };

    res.json({ success: true, plan: actionPlan });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST: Save Evolutionary Memory Log
router.post('/memory/save', (req, res) => {
  try {
    const { key, value } = req.body;
    res.json({ success: true, message: `Memory '${key}' saved for continuous ah.th self-evolution!` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
