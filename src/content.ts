// Real portfolio content, taken from the previous site (git HEAD of the old repo).
export const SHOWREEL_ID = '72naucgTrNs'

export const LINKS = {
  behance: 'https://www.behance.net/hashir11',
  linkedin: 'https://linkedin.com/in/hashir-khan-0b3675114',
  email: 'mailto:Hashirkhan949@gmail.com',
}

export const INTRO =
  'Lead Game UI/UX Designer, 2D/3D Animator and Motion Graphics Designer. Eight years across OBJECTS, 3TECHNO, MINDAQUA and TECHVENTER, working independently since 2017.'

export const HEADLINE = ['Game UI/UX.', 'Motion.', '3D.']

// ---- Experience & skills (real content from the previous site) ----
export const STATS = [
  { value: 8, suffix: '+', label: 'Years' },
  { value: 4, suffix: '', label: 'Studios' },
  { value: 2, suffix: '', label: 'Awards' },
  { value: 12, suffix: '', label: 'Projects' },
]

export type Role = { company: string; role: string; place: string; award?: string; summary: string }

export const EXPERIENCE: Role[] = [
  {
    company: 'OBJECTS',
    role: 'Lead 2D/3D Animator · Motion Graphics · Game UI/UX',
    place: 'Pakistan',
    award: 'Employee of the Year',
    summary:
      'Led game design assets, trailers, creatives and marketing content. Designed HUDs, menus, onboarding, shops and gameplay screens. Blender trailers, 3D model optimisation, texture work, Unity visual placement. Mentored juniors.',
  },
  {
    company: '3TECHNO',
    role: 'UI/UX · Motion Graphics · Graphic Designer',
    place: 'Pakistan',
    award: 'Creative Mind Award',
    summary:
      'Mobile and web interfaces with wireframes and prototypes. Motion graphics, explainer and promo videos, branding and visual identity.',
  },
  {
    company: 'MINDAQUA',
    role: 'Graphic Designer & Animator',
    place: 'Pakistan',
    summary: 'Promo videos, product animations, explainer visuals, branding and digital graphics.',
  },
  {
    company: 'TECHVENTER',
    role: 'Graphic Designer',
    place: 'Pakistan',
    summary: 'Logos, visual identities, marketing visuals and brand assets.',
  },
]

export const TOOLS = ['Unity', 'Blender', 'After Effects', 'Photoshop', 'Illustrator', 'Figma', 'Rive']

export const CAPABILITIES = [
  { title: 'Game UI/UX', items: ['HUDs and menus', 'Onboarding flows', 'Shops and gameplay screens'] },
  { title: 'Motion & animation', items: ['Game trailers', 'Explainer and promo videos', '2D app animation'] },
  { title: '3D', items: ['Blender trailers', 'Model optimisation', 'Texture work', 'Unity visual placement'] },
  { title: 'Brand & product UI', items: ['Wireframes and prototypes', 'Mobile and web interfaces', 'Logos and visual identity'] },
]

export const CONTACT_EMAIL = 'Hashirkhan949@gmail.com'

// ---- About + Expertise (copy and facts taken from the previous site) ----
export const ABOUT = {
  title: 'Designing at the intersection of play and precision.',
  paragraphs: [
    'I lead 2D/3D animation, motion graphics and game UI/UX, from concept to shipped product. Eight years across game studios and agencies: OBJECTS, 3TECHNO, MINDAQUA, TECHVENTER.',
    'I build HUDs, menus, onboarding flows and game trailers in Blender, optimise 3D models and textures, and craft the motion language that ties products together. AI-assisted workflows are part of my daily practice.',
  ],
  philosophy:
    'I create immersive digital experiences through game interfaces, animation, motion graphics and 3D design, from cinematic trailers and brand videos to explainer animations and interactive product UI.',
}

export const EXPERTISE = [
  { title: 'UI/UX Design', text: 'Mobile and web interfaces, from wireframes to prototypes.' },
  { title: 'Game UI/UX Design', text: 'HUDs, menus, onboarding flows, shops and gameplay screens.' },
  { title: '2D Animation', text: 'App and product animation, such as the Post SMTP mobile app and extension films.' },
  { title: '3D Animation', text: 'Cinematic game trailers built in Blender.' },
  { title: 'Motion Graphics', text: 'Explainer, promo and brand videos, and the motion language that ties a product together.' },
  { title: '3D Modeling and Environments', text: '3D model and texture optimisation, and visual placement inside Unity.' },
  { title: 'AI Video Production', text: 'AI-assisted workflows, including the Black Myth Wukong cinematic trailer concept.' },
]
