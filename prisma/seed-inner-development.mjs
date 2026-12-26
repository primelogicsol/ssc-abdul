import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const PRACTICES = [
  // 1. MEDITATION (2)
  {
    slug: 'muraqaba-heart-vigilance',
    title: 'Murāqaba al-Qalb (Silent Heart Vigilance)',
    category: 'meditation',
    difficultyLevel: 'beginner',
    durationMinutes: 20,
    description:
      'Disciplined silent inward attentiveness resting receptive awareness at the spiritual heart without forced mental imagery.',
    instructions:
      '1. Sit upright in a quiet space with shoulders relaxed and eyes gently closed.\n2. Release deliberate discursive planning for three slow natural breaths.\n3. Rest quiet, non-grasping attention at the center of the chest (the locus of the qalb).\n4. When stray thoughts (khawāṭir) arise, do not debate or suppress them; simply recognize them and return attention to inward stillness.\n5. Conclude after twenty minutes with one minute of quiet ethical intention before rising.',
    benefits: [
      'Stabilizes meta-awareness and reduces involuntary cognitive rumination',
      'Cultivates emotional equanimity and non-reactive presence',
      'Establishes the attentional foundation required for advanced contemplative stages',
    ],
    prerequisites: [
      'Quiet, uninterrupted environment',
      'Sincere ethical intention (niyyah) free of pursuit of extraordinary states',
    ],
    traditionSource: 'Classical Naqshbandī, Suhrawardī, and Baghdādī contemplative manuals',
    status: 'approved',
  },
  {
    slug: 'muraqaba-ahadiyya-unitive-stillness',
    title: 'Murāqaba of Unitive Presence (Ḥuḍūr)',
    category: 'meditation',
    difficultyLevel: 'advanced',
    durationMinutes: 30,
    description:
      'Sustained non-conceptual stillness oriented toward pure awareness of Divine Presence beyond sensory and egoic self-reference.',
    instructions:
      '1. Enter seated stillness following five minutes of preparatory breath regulation.\n2. Gather dispersed sensory attention inward from outward distractions toward simple wakeful presence.\n3. Relinquish analysis, internal commentary, and expectation of experiential phenomena.\n4. Maintain lucid, humble stillness (ḥuḍūr) for twenty-five minutes, anchoring awareness in gratitude rather than self-observation.\n5. Transition gradually back to ordinary activity while preserving ethical attentiveness (yād dāsht).',
    benefits: [
      'Deepens sustained non-dual attentional stability amidst complex responsibilities',
      'Dissolves subtle self-preoccupation and spiritual ostentation',
      'Integrates contemplative stillness with lucid everyday moral agency',
    ],
    prerequisites: [
      'Consistent daily practice of foundational Murāqaba al-Qalb',
      'Grounded ethical equilibrium and mentorship orientation',
    ],
    traditionSource: 'Mujaddidī-Naqshbandī and Kubrawī psychology of presence',
    status: 'approved',
  },

  // 2. DHIKR (2)
  {
    slug: 'dhikr-lisani-rhythmic-remembrance',
    title: 'Dhikr Lisānī (Measured Vocal Remembrance)',
    category: 'dhikr',
    difficultyLevel: 'beginner',
    durationMinutes: 15,
    description:
      'Cadenced, low-voiced articulation of sacred remembrance aligning speech, auditory attention, and inward sincerity.',
    instructions:
      '1. Sit comfortably with hands resting on the knees and spine balanced.\n2. Articulate the chosen phrase of remembrance (such as Subḥān Allāh, Al-ḥamdu lillāh, or Lā ilāha illā Allāh) softly and evenly, without vocal strain.\n3. Listen attentively to each syllable so that tongue, ear, and heart remain unified.\n4. If repetition becomes mechanical, pause for one full breath to restore conscious meaning.\n5. After fifteen minutes, remain silent for two minutes allowing the resonance of remembrance to settle inwardly.',
    benefits: [
      'Harmonizes verbal, auditory, and affective attention around a single anchor',
      'Interrupts habitual anxious or cynical internal monologue',
      'Nurtures gratitude, humility, and steady affective warmth',
    ],
    prerequisites: [
      'Respectful composure (adab) and unhurried pacing',
    ],
    traditionSource: 'Qādirī, Chishtī, and Shādhilī foundational liturgical pedagogy',
    status: 'approved',
  },
  {
    slug: 'dhikr-khafi-silent-heart-invocation',
    title: 'Dhikr Khafī (Silent Remembrance of the Heart)',
    category: 'dhikr',
    difficultyLevel: 'intermediate',
    durationMinutes: 25,
    description:
      'Internalized, soundless invocation synchronized with the rhythm of the heart while maintaining full outward composure.',
    instructions:
      '1. Close the lips gently and rest the tip of the tongue lightly against the upper palate.\n2. Direct awareness to the subtle beat of the heart without muscular tension.\n3. Mentally coordinate silent remembrance with inward awareness—releasing distractions on negation and resting in Divine Reality on affirmation.\n4. Keep the body completely still and natural, avoiding artificial breath-holding.\n5. Carry this quiet inward remembrance smoothly into subsequent work and conversation (khalwat dar anjuman).',
    benefits: [
      'Enables continuous contemplative recollection amidst professional and civic duties',
      'Refines subtle attentional precision without outward display',
      'Protects sincerity in accordance with Malāmatī and Khwājagān ethics',
    ],
    prerequisites: [
      'Familiarity with vocal dhikr and steady natural breathing',
    ],
    traditionSource: 'Khwājagān-Naqshbandī principle of Khalwat dar Anjuman (Solitude in the Crowd)',
    status: 'approved',
  },

  // 3. BREATH WORK (2)
  {
    slug: 'hosh-dar-dam-conscious-breathing',
    title: 'Hōsh dar Dam (Conscious Awareness in Every Breath)',
    category: 'breath_work',
    difficultyLevel: 'beginner',
    durationMinutes: 15,
    description:
      'The classical Khwājagān discipline of maintaining lucid, wakeful presence throughout each inhalation, transition, and exhalation.',
    instructions:
      '1. Assume a balanced seated posture allowing the diaphragm to move freely.\n2. Observe the natural inflow of breath through the nostrils without forcing depth or speed.\n3. Notice the brief, quiet pause between inhalation and exhalation, guarding against heedlessness (ghaflah) at the transition points.\n4. Allow each exhalation to release accumulated physical and emotional tension.\n5. Sustain uninterrupted breath-by-breath awareness for fifteen minutes, treating every breath as a trust.',
    benefits: [
      'Regulates autonomic arousal and calms stress reactivity',
      'Prevents mental drift by anchoring consciousness in immediate physiological rhythm',
      'Builds continuous mindfulness transferable to walking, reading, and dialogue',
    ],
    prerequisites: [
      'Natural, unforced nasal breathing without hyperventilation or strain',
    ],
    traditionSource: 'ʿAbd al-Khāliq al-Ghijduwānī & Bahāʾuddīn Naqshband (Kalimāt-i Qudsiyya)',
    status: 'approved',
  },
  {
    slug: 'pas-i-anfas-synchronized-breath-recollection',
    title: 'Pās-i Anfās (Breath-Synchronized Recollection)',
    category: 'breath_work',
    difficultyLevel: 'intermediate',
    durationMinutes: 20,
    description:
      'Subtle coordination of natural inhalation and exhalation with silent inward recollection practiced in Chishtī, Kubrawī, and Kashmīrī Rishī lineages.',
    instructions:
      '1. Sit quietly and allow the breath to settle into a slow, effortless cadence for three minutes.\n2. On each natural inhalation, cultivate inward receptivity and wakeful presence.\n3. On each natural exhalation, silently release egoic grasping, resentment, and distraction.\n4. Never strain the lungs or force prolonged retention; smoothness and gentleness are primary markers of correct practice.\n5. Conclude with three minutes of silent stillness observing the calm clarity of mind and breath.',
    benefits: [
      'Unifies respiratory rhythm, vagal calm, and contemplative focus',
      'Reduces fragmented attention during periods of intellectual or emotional fatigue',
      'Prepares the nervous system for deeper silent meditation',
    ],
    prerequisites: [
      'Completion of foundational Hōsh dar Dam practice',
      'Avoidance of forceful breath retention if experiencing dizziness or respiratory discomfort',
    ],
    traditionSource: 'Chishtī-Ṣābirī (ʿAbd al-Quddūs Gangōhī) and Kashmīrī Rishī contemplative discipline',
    status: 'approved',
  },

  // 4. CONTEMPLATION (2)
  {
    slug: 'muhasaba-daily-ethical-self-accounting',
    title: 'Muḥāsabat al-Nafs (Structured Ethical Self-Accounting)',
    category: 'contemplation',
    difficultyLevel: 'beginner',
    durationMinutes: 15,
    description:
      'Reflective evening review of intentions, speech, and actions pioneered by al-Ḥārith al-Muḥāsibī and Abū Ḥāmid al-Ghazālī.',
    instructions:
      '1. Set aside fifteen quiet minutes near the close of the day with a notebook or in silent seated reflection.\n2. Recall the day chronologically without harsh self-condemnation or defensive rationalization.\n3. Examine three dimensions: (a) intentions behind key decisions, (b) integrity and kindness of speech, and (c) moments of impatience, pride, or neglect.\n4. Acknowledge what was wholesome with gratitude rather than self-congratulation.\n5. Formulate one concrete reparative or corrective commitment (muʿāhada) for the following day.',
    benefits: [
      'Develops objective moral self-knowledge and cognitive honesty',
      'Uncovers subtle rationalizations of the ego (nafs) before they harden into habit',
      'Aligns contemplative practice directly with character transformation and interpersonal ethics',
    ],
    prerequisites: [
      'Commitment to honest, balanced self-observation without scrupulosity or despair',
    ],
    traditionSource: 'Al-Ḥārith al-Muḥāsibī (al-Riʿāya) & Abū Ḥāmid al-Ghazālī (Iḥyāʾ ʿUlūm al-Dīn, Book XXXVIII)',
    status: 'approved',
  },
  {
    slug: 'tafakkur-contemplative-inquiry-signs',
    title: 'Tafakkur fī al-Āfāq wa al-Anfus (Contemplative Inquiry into Nature & Self)',
    category: 'contemplation',
    difficultyLevel: 'intermediate',
    durationMinutes: 20,
    description:
      'Structured reflective contemplation upon cosmic order, impermanence, and inward consciousness to awaken wisdom (ḥikmah).',
    instructions:
      '1. Select one focal subject of contemplation: an observable natural order, the transience of time, or the interdependence of living beings.\n2. Spend five minutes observing or recalling its precise empirical structure and beauty.\n3. Shift from purely analytical classification to contemplative wonder: reflect on contingency, coherence, and ethical responsibility.\n4. Ask how this recognition reorients your priorities, humility, and service to others.\n5. Rest in quiet appreciation for the final five minutes without rushing to verbal conclusions.',
    benefits: [
      'Bridges scientific observation and philosophical reflection with interior awe',
      'Broadens perspective beyond narrow self-interest and short-term anxiety',
      'Deepens ecological and civilizational responsibility',
    ],
    prerequisites: [
      'Quiet reflective focus free of hurried multitasking',
    ],
    traditionSource: 'Early Syrian & Baghdādī Tafakkur tradition (Abū al-Dardāʾ, Abū Sulaymān al-Dārānī, Ghazālī Book XXXIX)',
    status: 'approved',
  },

  // 5. VISUALIZATION (2)
  {
    slug: 'tasawwur-lataif-luminous-heart-centering',
    title: 'Laṭīfat al-Qalb Luminous Centering',
    category: 'visualization',
    difficultyLevel: 'intermediate',
    durationMinutes: 20,
    description:
      'Gentle contemplative orientation using subtle inner light at the spiritual heart to clarify affective turbulence and cultivate compassion.',
    instructions:
      '1. Sit in poised stillness and establish calm, even breathing for three minutes.\n2. Bring gentle awareness to the heart center without straining the eyes or forehead.\n3. Envision a quiet, clear, warm luminosity (nūr) suffusing the heart space—symbolizing clarity, mercy, and truthfulness rather than literal sensory hallucination.\n4. With each breath, allow heaviness, resentment, and mental clutter to dissolve into calm spaciousness.\n5. Release all deliberate imagery during the final five minutes, resting in simple clear awareness.',
    benefits: [
      'Softens defensive emotional constriction and cultivates empathetic warmth',
      'Trains subtle attentional stability using classical Kubrawī light phenomenology',
      'Provides a structured bridge between conceptual reflection and wordless stillness',
    ],
    prerequisites: [
      'Understanding that contemplative light imagery is pedagogical and symbolic, not a pursuit of visions',
    ],
    traditionSource: 'Najmuddīn Kubrā (Fawāʾiḥ al-Jamāl) & ʿAlāʾ al-Dawla al-Simnānī subtle-center pedagogy',
    status: 'approved',
  },
  {
    slug: 'tasawwur-adab-exemplar-presence',
    title: 'Contemplative Orientation of Ethical Exemplarity (Ṣuḥbah Reminiscence)',
    category: 'visualization',
    difficultyLevel: 'advanced',
    durationMinutes: 20,
    description:
      'Reflective visualization of noble prophetic and sage character qualities (ḥilm, mercy, truthfulness) to internalize ethical comportment before challenging encounters.',
    instructions:
      '1. Begin with three minutes of quiet breath regulation and sincere ethical intention.\n2. Recall the documented composure, forbearance (ḥilm), generosity, and truthfulness exemplified by the great spiritual masters under adversity.\n3. Vividly picture yourself embodying that exact calm dignity, attentive listening, and fairness within an upcoming real-world responsibility.\n4. Notice any internal resistance or egoic defensiveness, and soften it through silent remembrance.\n5. Conclude by dedicating your outward conduct to principled service and truthfulness.',
    benefits: [
      'Translates abstract virtue ethics into embodied behavioral readiness',
      'Reduces interpersonal reactivity in high-stakes professional and family settings',
      'Strengthens moral character consolidation (maqām) over transient emotion (ḥāl)',
    ],
    prerequisites: [
      'Grounded familiarity with Muḥāsaba and classical adab literature',
    ],
    traditionSource: 'Suhrawardī (ʿAwārif al-Maʿārif) & Shādhilī character-refinement pedagogy',
    status: 'approved',
  },
];

const WAZEEFIAS = [
  {
    title: 'Wird al-Ṣubḥ: Morning Orientation & Intentionality Framework',
    category: 'Daily Practice',
    description:
      'A structured twenty-minute morning framework aligning breath regulation, gratitude recollection, and ethical covenant (muʿāhada) at the threshold of daily work.',
    components: [
      '5 minutes Hōsh dar Dam (conscious nasal breath stabilization)',
      '10 minutes measured morning dhikr of gratitude and divine unity',
      '5 minutes silent muʿāhada (explicit ethical commitment for speech, honesty, and service)',
    ],
    ethicalFoundations: [
      'Sincerity of intention (ikhlāṣ) prior to social engagement',
      'Stewardship of time and speech throughout professional duties',
      'Avoidance of reactive anger and careless judgment',
    ],
    outcomes: [
      'Baseline attentional calm before cognitive workload begins',
      'Greater alignment between stated principles and daily conduct',
      'Reduced morning fragmentation and digital reactivity',
    ],
  },
  {
    title: 'Wuqūf-i Qalbī: Cognitive Vigilance & Thought-Discernment Discipline',
    category: 'Cognitive Development',
    description:
      'A classical Naqshbandī-Muḥāsibī framework training real-time observation of incoming mental impulses (khawāṭir) before they cascade into speech or action.',
    components: [
      'Periodic three-breath attentional check-ins (nazar bar qadam) between daily tasks',
      'Non-judgmental labeling and release of egoic, envious, or anxious thought-streams',
      'Fifteen-minute midday silent heart centering (wuqūf-i qalbī)',
    ],
    ethicalFoundations: [
      'Intellectual humility and epistemic honesty regarding personal motives',
      'Refusal to act upon unverified suspicion or reactive impulse',
      'Concealment of spiritual effort free of ostentation (Malāmatī ethic)',
    ],
    outcomes: [
      'Expanded cognitive pause between stimulus and behavioral response',
      'Diminished compulsive rumination and attentional scatter',
      'Clearer discernment under organizational and academic pressure',
    ],
  },
  {
    title: 'Arbaʿīn al-Sulūk: Forty-Day Progressive Character Consolidation',
    category: 'Path Architecture',
    description:
      'A graduated forty-day cycle integrating daily invocation, frugality of speech, and evening self-accounting to stabilize a single developmental virtue (maqām).',
    components: [
      'Selection of one target character station (patience, truthfulness, or forbearance)',
      'Twenty minutes daily seated murāqaba and silent remembrance',
      'Nightly five-line written muḥāsaba tracking behavioral consistency',
    ],
    ethicalFoundations: [
      'Prioritizing durable character (maqām) over fleeting emotional peaks (ḥāl)',
      'Consistency and moderation without extreme ascetic self-harm',
      'Accountability to truthful self-appraisal',
    ],
    outcomes: [
      'Measurable stabilization of a chosen ethical disposition across forty days',
      'Heightened resilience during interpersonal friction',
      'Structured foundation for mentored developmental progression',
    ],
  },
  {
    title: 'Taṣfiyat al-Ṣadr: Heart Softening & Resentment Release Protocol',
    category: 'Heart Practice',
    description:
      'A restorative Chishtī and Shādhilī contemplative discipline cultivating inward spaciousness (sharḥ al-ṣadr), forgiveness, and compassionate goodwill.',
    components: [
      'Ten minutes gentle breath-synchronized release of somatic chest tension',
      'Ten minutes quiet heart invocation of mercy (Raḥmah) and peace (Salām)',
      'Deliberate prayer of goodwill for colleagues, adversaries, and community',
    ],
    ethicalFoundations: [
      'Cleansing the heart of malice (ghill), envy (ḥasad), and grievance hoarding',
      'Distinguishing principled justice from personal vindictiveness',
      'Generosity of spirit modeled on Chishtī and Rishī hospitality',
    ],
    outcomes: [
      'Reduction of chronic affective bitterness and interpersonal defensiveness',
      'Increased empathetic listening capacity in dialogue',
      'Sustained emotional warmth alongside principled boundaries',
    ],
  },
  {
    title: 'Tafakkur & Taḥqīq: Contemplative Textual & Phenomenological Inquiry',
    category: 'Contemplative Inquiry',
    description:
      'A disciplined reading and reflection protocol combining philological precision with slow contemplative digestion of classical wisdom texts.',
    components: [
      'Slow reading of a brief passage from Qushayrī, Ghazālī, Ibn ʿArabī, or Nund Rishī',
      'Ten minutes silent reflection examining how the passage diagnoses one’s present condition',
      'Concise synthesis distinguishing historical text, philosophical meaning, and lived application',
    ],
    ethicalFoundations: [
      'Intellectual rigor resisting superficial quotation or anachronism',
      'Reading for inward transformation rather than polemical superiority',
      'Respect for primary sources and scholarly precision',
    ],
    outcomes: [
      'Deeper retention and experiential comprehension of classical Sufi philosophy',
      'Integration of analytical scholarship with contemplative self-knowledge',
      'Refined capacity for nuanced interdisciplinary reflection',
    ],
  },
  {
    title: 'Adab al-Khidmah: Evening Accounting & Restorative Service Framework',
    category: 'Ethical Refinement',
    description:
      'An end-of-day Suhrawardī and Murīdī-inspired framework uniting nightly self-examination (muḥāsaba) with concrete daily acts of unobtrusive service (khidmah).',
    components: [
      'One intentional, unannounced act of practical service or assistance each day',
      'Fifteen minutes evening muḥāsaba reviewing fairness, promises kept, and speech',
      'Three minutes quiet gratitude recollection before sleep',
    ],
    ethicalFoundations: [
      'Service to creation as the acid test of authentic spiritual claim',
      'Fulfillment of trusts, contracts, and family/civic obligations',
      'Humility that seeks zero recognition for charitable acts',
    ],
    outcomes: [
      'Direct translation of inner practice into trustworthy civic and professional conduct',
      'Early correction of ethical blind spots',
      'Restful sleep grounded in cleared conscience and gratitude',
    ],
  },
];


async function main() {
  for (const p of PRACTICES) {
    await prisma.practice.upsert({
      where: { slug: p.slug },
      update: p,
      create: p,
    });
  }

  const existingWazifas = await prisma.wazifaSubmission.findMany({
    select: { id: true, title: true },
  });
  const byTitle = new Map(existingWazifas.map((w) => [w.title, w.id]));

  for (const w of WAZEEFIAS) {
    const payload = {
      userName: 'Sufi Science Center Editorial Board',
      email: 'research@sufisciencecenter.info',
      title: w.title,
      category: w.category,
      components: w.components,
      ethicalFoundations: w.ethicalFoundations,
      outcomes: w.outcomes,
      description: w.description,
      status: 'published',
    };
    if (byTitle.has(w.title)) {
      await prisma.wazifaSubmission.update({
        where: { id: byTitle.get(w.title) },
        data: payload,
      });
    } else {
      await prisma.wazifaSubmission.create({ data: payload });
    }
  }

  const [approvedPractices, publishedWazeefias] = await Promise.all([
    prisma.practice.count({ where: { status: 'approved' } }),
    prisma.wazifaSubmission.count({ where: { status: 'published' } }),
  ]);
  console.log('Seeded Inner Development tables:', { approvedPractices, publishedWazeefias });
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
