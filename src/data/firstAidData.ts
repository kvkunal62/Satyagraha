import { FirstAidTopic, LegalRightTopic } from '../types';

export const OFFLINE_FIRST_AID_TOPICS: FirstAidTopic[] = [
  {
    id: 'fa-tear-gas',
    title: 'Tear Gas & Pepper Spray Exposure',
    category: 'Chemical/Gas',
    summary: 'Immediate decontamination procedures for CS gas, OC pepper spray, and chemical irritants.',
    symptoms: [
      'Intense burning sensation in eyes, nose, throat, and skin',
      'Profuse tearing and involuntary eyelid blinking / closure',
      'Coughing, shortness of breath, and chest tightness',
      'Nausea and skin redness or chemical burns'
    ],
    steps: [
      'STAY CALM: Panic increases oxygen intake and deepens chemical inhalation.',
      'MOVE UPWIND / HIGH GROUND: Gas is heavier than air and settles in low ground and enclosed alleys.',
      'DO NOT RUB EYES: Rubbing embeds micro-crystals deeper into corneal tissue.',
      'FLUSH EYES WITH SALINE OR CLEAN WATER: Tilt head sideways so water flows from the inner eye outward away from face.',
      'BLOW NOSE & SPIT: Expel residue from nasal passages and mouth. Do NOT swallow saliva.',
      'REMOVE CONTAMINATED CLOTHING: Cut off pullover shirts or unbutton carefully without pulling over eyes.',
      'WASH SKIN WITH SOAP & COLD WATER: Cold water closes skin pores. Avoid warm water or oil-based lotions.'
    ],
    warnings: [
      'NEVER put milk, baking soda, or acidic vinegar directly into eyes — use sterile 0.9% saline or pure water only.',
      'Remove contact lenses immediately with clean hands and discard them.'
    ]
  },
  {
    id: 'fa-heat-exhaustion',
    title: 'Heat Exhaustion & Heat Stroke',
    category: 'Thermal/Heat',
    summary: 'Emergency response for severe heat stress in hot, crowded outdoor conditions.',
    symptoms: [
      'Heavy sweating, cold pale clammy skin',
      'Dizziness, lightheadedness, or fainting',
      'Fast weak pulse, muscle cramps',
      'Confusion, high body temp (>40°C / 104°F) indicates Heat Stroke'
    ],
    steps: [
      'MOVE TO SHADE OR VENTILATED AREA: Get out of direct sunlight and dense crowd clusters immediately.',
      'LOOSEN CLOTHING: Remove heavy vests, jackets, tight belts, and headwear.',
      'SIP COOL FLUIDS: Drink water with ORS (Oral Rehydration Salts) or electroytes slowly. Avoid gulping.',
      'APPLY COOL COMPRESSES: Place wet cloths or ice packs on neck, armpits, and groin where major blood vessels run.',
      'FAN THE PERSON: Create air movement to encourage evaporative cooling.'
    ],
    warnings: [
      'If the person loses consciousness, stops sweating, or vomits, elevate legs slightly and call for emergency medical evacuation — this is a life-threatening Heat Stroke.'
    ]
  },
  {
    id: 'fa-bleeding-cuts',
    title: 'Severe Bleeding & Cuts Control',
    category: 'Trauma/Bleeding',
    summary: 'Direct pressure techniques to stop arterial and venous hemorrhaging.',
    symptoms: [
      'Steady dripping or spurting blood from lacerations or blunt trauma',
      'Weakness, rapid pulse, pale skin indicating blood loss shock'
    ],
    steps: [
      'APPLY DIRECT PRESSURE: Place a sterile gauze or clean cloth directly over the wound and press down firmly with both hands.',
      'MAINTAIN CONTINUOUS PRESSURE: Do NOT lift gauze to check blood flow for at least 10 minutes.',
      'ADD MORE GAUZE OVER SATURATED CLOTH: If blood soaks through, add layers on top without removing original padding.',
      'ELEVATE WOUND ABOVE HEART LEVEL: If no bone fracture is suspected, raise the injured limb.',
      'SECURE WITH COMPRESSION BANDAGE: Wrap tightly enough to maintain pressure, but verify distal pulse exists.'
    ],
    warnings: [
      'Only use a tourniquet for life-threatening limb hemorrhage when direct pressure fails. Note exact application time on forehead.'
    ]
  },
  {
    id: 'fa-asthma-respiration',
    title: 'Asthma Attack & Airway Distress',
    category: 'Respiration',
    summary: 'Management of acute respiratory spasm triggered by dust, smoke, stress, or gas.',
    symptoms: [
      'Severe wheezing, gasping for breath',
      'Inability to speak full sentences without pausing',
      'Blueish tint to lips or fingernails (cyanosis)'
    ],
    steps: [
      'SIT UPRIGHT: Keep chest open and leaning slightly forward. Do NOT allow person to lie down.',
      'ADMINISTER SALBUTAMOL / INHALER: Assist with 2 to 4 puffs of quick-relief inhaler (with spacer if available).',
      'CALM REASSURANCE: Encourage slow, steady diaphragmatic breathing in through nose and out through pursed lips.',
      'REPEAT INHALER PUFFS: If no improvement after 4 minutes, administer 2 more puffs.'
    ],
    warnings: [
      'If lips turn blue or chest retracts deeply below ribs, request urgent medical SOS transport immediately.'
    ]
  },
  {
    id: 'fa-burns',
    title: 'Thermal & Chemical Burns',
    category: 'Thermal/Heat',
    summary: 'Immediate care for 1st, 2nd, and 3rd-degree burns.',
    symptoms: [
      'Redness and pain (1st degree)',
      'Blisters and skin swelling (2nd degree)',
      'Charred, white, or painless skin due to nerve damage (3rd degree)'
    ],
    steps: [
      'COOL IMMEDIATELY WITH RUNNING WATER: Flush thermal burns under cool clean tap water for 10–20 minutes.',
      'REMOVE JEWELRY & CONSTRAINING ITEMS: Do so before swelling sets in.',
      'COVER LOOSELY WITH STERILE NON-STICK DRESSING: Use clean plastic cling film or sterile non-adhesive pad.',
      'ELEVATE BURNED EXTREMITIES: Reduces localized edema and pain.'
    ],
    warnings: [
      'NEVER apply butter, oil, toothpaste, or ice directly to severe burns.',
      'Do NOT pop or puncture burn blisters.'
    ]
  },
  {
    id: 'fa-cpr-basics',
    title: 'CPR Basics & Recovery Position',
    category: 'Basic Life Support',
    summary: 'Hands-Only CPR guidelines for unresponsive non-breathing victims.',
    symptoms: [
      'Unresponsive to voice or firm shoulder tap',
      'Absence of normal breathing or gasping only'
    ],
    steps: [
      'VERIFY SAFETY & RESPONSIVENESS: Check scene is clear. Shake shoulders and ask loudly "Are you okay?".',
      'POSITION HANDS IN CENTER OF CHEST: Place heel of one hand on middle of breastbone, interlock fingers of second hand.',
      'COMPRESS HARD & FAST: Push down at least 2 inches (5cm) at a rate of 100–120 compressions/minute (to beat of "Staying Alive").',
      'ALLOW FULL CHEST RECOIL: Let chest return to normal position between every push.',
      'RECOVERY POSITION FOR BREATHING VICTIMS: Roll unresponsive but breathing person onto their left side with head tilted back.'
    ],
    warnings: [
      'Perform continuous compressions without stopping until medical help arrives or victim shows signs of life.'
    ]
  }
];

export const OFFLINE_LEGAL_RIGHTS: LegalRightTopic[] = [
  {
    id: 'lr-assembly',
    title: 'Right to Peaceful Assembly & Free Speech',
    lawReference: 'Constitution of India - Article 19(1)(a) & 19(1)(b)',
    keyPoints: [
      'Citizens have the fundamental right to assemble peacefully without arms.',
      'Section 144 orders must be reasonable, proportionate, and temporary — blanket indefinite bans are subject to judicial review.',
      'Police cannot use lethal force or unprovoked baton charges against peaceful assemblies.'
    ],
    advice: 'If ordered to disperse under Sec 129 CrPC/BNSS, move calmly toward designated safe exits. Record events from a safe distance without obstructing officers.'
  },
  {
    id: 'lr-arrest-rights',
    title: 'Rights Upon Arrest & Detention',
    lawReference: 'Constitution of India Art 22, CrPC Sec 50, 50A, 57 / BNSS Sec 47, 48, 58',
    keyPoints: [
      'Right to Know Grounds of Arrest: Police must explicitly inform you of the exact offense and reasons for arrest.',
      'Right to Inform a Relative/Friend: Police MUST immediately notify your nominated family member or advocate (Sec 50A CrPC).',
      '24-Hour Magistrate Limit: No person can be detained for more than 24 hours without being produced before a Judicial Magistrate (Art 22(2)).',
      'Right to Legal Counsel: You have the right to consult and be defended by a lawyer of your choice from the moment of arrest.'
    ],
    advice: 'State clearly: "I wish to exercise my right to remain silent until my lawyer is present." Do not sign blank papers or unread statements.'
  },
  {
    id: 'lr-women-rights',
    title: 'Special Protections for Women in Detention',
    lawReference: 'CrPC Sec 46(4), Sec 51(2), Sec 53A / BNSS Sec 43, 51',
    keyPoints: [
      'No arrest of a woman after sunset and before sunrise except under exceptional circumstances with prior written permission of a Judicial Magistrate.',
      'Body search of a female detainee can ONLY be conducted by a female police officer with strict regard to decency.',
      'Female detainees must be kept in separate women police stations/cells.'
    ],
    advice: 'If detained after sunset, demand female police escort and immediate Magistrate presentation.'
  },
  {
    id: 'lr-phone-seizure',
    title: 'Device & Phone Inspection Protections',
    lawReference: 'Puttaswamy Right to Privacy Judgment & IT Act Provisions',
    keyPoints: [
      'Police cannot arbitrarily seize or search your personal phone/laptop without a specific seizure memo and valid warrant or judicial authorization.',
      'You are not legally obligated to reveal passcodes or decrypt biometric locks under coercion.',
      'Demanding a formal Seizure Memo (Panchnama) with serial number, IMEI, and witness signatures is mandatory for any confiscated hardware.'
    ],
    advice: 'Use ProtectMesh Disguise Mode or Panic Wipe if safety is compromised. Always ask for an official written seizure receipt if a phone is confiscated.'
  }
];
