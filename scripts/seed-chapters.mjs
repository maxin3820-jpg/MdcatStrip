import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://afgcakqixnvtixbzrsuu.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const chapters = [
  // Biology (16)
  { subject: 'Biology', name: 'Acellular Life',              sort_order: 1  },
  { subject: 'Biology', name: 'Bioenergetics',               sort_order: 2  },
  { subject: 'Biology', name: 'Biological Molecules',        sort_order: 3  },
  { subject: 'Biology', name: 'Biotechnology',               sort_order: 4  },
  { subject: 'Biology', name: 'Cell Structure and Function', sort_order: 5  },
  { subject: 'Biology', name: 'Circulation',                 sort_order: 6  },
  { subject: 'Biology', name: 'Coordination and Control',    sort_order: 7  },
  { subject: 'Biology', name: 'Digestion',                   sort_order: 8  },
  { subject: 'Biology', name: 'Enzymes',                     sort_order: 9  },
  { subject: 'Biology', name: 'Evolution',                   sort_order: 10 },
  { subject: 'Biology', name: 'Homeostasis',                 sort_order: 11 },
  { subject: 'Biology', name: 'Immunity',                    sort_order: 12 },
  { subject: 'Biology', name: 'Inheritance',                 sort_order: 13 },
  { subject: 'Biology', name: 'Reproduction',                sort_order: 14 },
  { subject: 'Biology', name: 'Respiration',                 sort_order: 15 },
  { subject: 'Biology', name: 'Support and Movement',        sort_order: 16 },

  // Chemistry (16)
  { subject: 'Chemistry', name: 'Alcohols and Phenols',                              sort_order: 1  },
  { subject: 'Chemistry', name: 'Aldehydes and Ketones',                             sort_order: 2  },
  { subject: 'Chemistry', name: 'Alkyl Halides',                                     sort_order: 3  },
  { subject: 'Chemistry', name: 'Atomic Structure',                                  sort_order: 4  },
  { subject: 'Chemistry', name: 'Carboxylic Acids',                                  sort_order: 5  },
  { subject: 'Chemistry', name: 'Chemical Bonding',                                  sort_order: 6  },
  { subject: 'Chemistry', name: 'Chemistry of Hydrocarbons',                         sort_order: 7  },
  { subject: 'Chemistry', name: 'Electrochemistry',                                  sort_order: 8  },
  { subject: 'Chemistry', name: 'Fundamental Principles of Organic Chemistry',       sort_order: 9  },
  { subject: 'Chemistry', name: 'Gases',                                             sort_order: 10 },
  { subject: 'Chemistry', name: 'Introduction to Fundamental Concepts of Chemistry', sort_order: 11 },
  { subject: 'Chemistry', name: 'Liquids',                                           sort_order: 12 },
  { subject: 'Chemistry', name: 'Macromolecules',                                    sort_order: 13 },
  { subject: 'Chemistry', name: 'Reaction Kinetics',                                 sort_order: 14 },
  { subject: 'Chemistry', name: 'S- and P-Block Elements',                           sort_order: 15 },
  { subject: 'Chemistry', name: 'Thermochemistry and Energetics of Chemical Reactions', sort_order: 16 },

  // Physics (11)
  { subject: 'Physics', name: 'Alternating Current',          sort_order: 1  },
  { subject: 'Physics', name: 'Current Electricity',          sort_order: 2  },
  { subject: 'Physics', name: 'Electromagnetism',             sort_order: 3  },
  { subject: 'Physics', name: 'Electrostatics',               sort_order: 4  },
  { subject: 'Physics', name: 'Fluid Dynamics',               sort_order: 5  },
  { subject: 'Physics', name: 'Force and Motion',             sort_order: 6  },
  { subject: 'Physics', name: 'Rotational and Circular Motion', sort_order: 7 },
  { subject: 'Physics', name: 'Thermodynamics',               sort_order: 8  },
  { subject: 'Physics', name: 'Vectors and Equilibrium',      sort_order: 9  },
  { subject: 'Physics', name: 'Waves',                        sort_order: 10 },
  { subject: 'Physics', name: 'Work and Energy',              sort_order: 11 },

  // English (2)
  { subject: 'English', name: 'Formal and Lexical Aspect of Language', sort_order: 1 },
  { subject: 'English', name: 'Reading and Thinking Skills',           sort_order: 2 },

  // Logical Reasoning (4)
  { subject: 'Logical Reasoning', name: 'Course of Action',       sort_order: 1 },
  { subject: 'Logical Reasoning', name: 'Letter and Symbols Series', sort_order: 2 },
  { subject: 'Logical Reasoning', name: 'Logical Deductions',     sort_order: 3 },
  { subject: 'Logical Reasoning', name: 'Logical Problems',       sort_order: 4 },
];

const { error } = await supabase
  .from('chapters')
  .upsert(chapters, { onConflict: 'subject,name' });

if (error) {
  console.error('Failed:', error.message);
} else {
  console.log(`✅ Seeded ${chapters.length} chapters into Supabase`);
}
