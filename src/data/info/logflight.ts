import type { InfoEntry } from './types';

/** Log Flight drawer (Electronic Tech Log) and Raise Defect drawer. */
export const logFlightInfo: Record<string, InfoEntry> = {
  'log.page': {
    title: 'Electronic Tech Log',
    what: 'This is where you record a flight that has just happened. It replaces the paper tech log. It has three short steps: flight details, captain signs, engineer countersigns.',
    see: 'The steps are shown across the top. The current one is lit up in cyan and finished ones turn green with a tick.',
    how: 'When you finish, AirSENS saves the flight in the Logbook and adds its hours and cycles to the aircraft, its engines and its installed components. It then re-checks the aircraft\'s maintenance countdowns. If any task has less than 15% left and no open job exists for it, AirSENS also creates a work order in Backlog, marked [AUTO].',
  },
  'log.date': {
    title: 'Date',
    what: 'The day the flight took place.',
    see: 'It starts as today. Change it if you are entering an older flight.',
    how: 'Saved with the flight in the Logbook. The Command Deck utilization chart groups flights by this date.',
  },
  'log.from': {
    title: 'From',
    what: 'The airport the flight took off from.',
    see: 'A list of airport codes. It starts as the aircraft\'s home base.',
    how: 'Saved with the flight in the Logbook.',
  },
  'log.to': {
    title: 'To',
    what: 'The airport the flight landed at.',
    see: 'A list of airport codes.',
    how: 'Saved with the flight in the Logbook.',
  },
  'log.block': {
    title: 'Block Hours',
    what: 'How long the flight lasted, counted from leaving the gate to parking at the other end. It is not just the time in the air.',
    see: 'A number in hours. 1.5 means one and a half hours. It must be more than zero or AirSENS will not continue.',
    how: 'This number is added to the airframe hours, to each engine\'s hours and to the hours of every installed component.',
  },
  'log.cycles': {
    title: 'Landings / Cycles',
    what: 'How many take-offs and landings this flight had. One take-off plus one landing counts as one cycle.',
    see: 'A whole number. Most normal flights are 1.',
    how: 'This number is added to the airframe cycles and to the engines\' cycles.',
  },
  'log.payload': {
    title: 'Payload (kg)',
    what: 'The weight carried on the flight, meaning passengers and cargo, not counting the aircraft or its fuel.',
    see: 'A number in kilograms.',
    how: 'Saved with the flight in the Logbook.',
  },
  'log.load': {
    title: 'Load Factor (%)',
    what: 'How full the aircraft was. 100% means completely full, 50% means half full.',
    see: 'A percentage between 0 and 100.',
    how: 'You type it as a percentage. AirSENS saves it as a fraction (80 becomes 0.80) with the flight.',
  },
  'log.haul': {
    title: 'Short or long haul',
    what: 'Whether this flight counts as short, long or ultra long haul.',
    see: 'A label and the hours per sector.',
    how: 'Block hours divided by landings. Up to 3 hours is short haul, over 3 up to 6 is long haul, over 6 is ultra long haul.',
  },
  'log.hard': {
    title: 'Hard landing',
    what: 'Tick this if the pilot reported a hard landing on this flight.',
    see: 'A tick box.',
    how: 'It is saved with the flight and counted in the aircraft hard landing total on the Structural page.',
  },
  'log.hardnote': {
    title: 'What happened',
    what: 'A short note about the hard landing.',
    see: 'A free text line.',
    how: 'Optional. Saved with the flight.',
  },
  'log.rollup': {
    title: 'After this entry',
    what: 'A preview. It shows what the hours and cycles will become once this flight is saved, before you commit to it.',
    see: 'Each line shows the number now in grey, an arrow, then the new number in cyan. You will see the airframe hours and cycles, and the hours of each engine.',
    how: 'New hours = current hours + the block hours you typed. New cycles = current cycles + the cycles you typed. Nothing is saved until you finish the sign-off.',
  },
  'log.skip': {
    title: 'Skip signatures',
    what: 'A shortcut that saves the flight straight away without going through the captain and engineer sign-off screens.',
    see: 'The hours and cycles update exactly the same way.',
    how: 'The flight is recorded against your name as the person who logged it.',
    note: 'At the moment the signature names and PINs typed on the sign-off screens are not saved with the flight, so signed and skipped entries end up the same in the Logbook.',
  },
  'log.captain': {
    title: 'Captain Sign-Off',
    what: 'The captain (the pilot in command) confirms the flight happened as written. It is the same job as the captain\'s signature in a paper tech log.',
    see: 'A summary of the flight at the top, then fields for the captain\'s name and a PIN.',
    how: 'The captain types their name and a PIN. For now AirSENS only checks that a name was entered and that the PIN has at least 4 digits.',
    note: 'This is a demo sign-off. The name and PIN are not stored with the flight yet. Real signatures need the server version of AirSENS.',
  },
  'log.pin': {
    title: 'PIN (4+ digits)',
    what: 'A short number code, standing in for a signature.',
    see: 'Type at least 4 digits. The characters are hidden as you type.',
    how: 'AirSENS only checks that you typed 4 or more digits. It does not compare the PIN with a saved one.',
    note: 'Demo sign-off only. The PIN is not stored.',
  },
  'log.engineer': {
    title: 'Engineer Countersignature',
    what: 'After the captain, the licensed engineer confirms the entry is correct and the aircraft is released to service.',
    see: 'A green banner showing the captain has signed, then a box showing who you are signing as, and a PIN field. The button finishes the entry and locks it.',
    how: 'You sign as the person who is logged in, so your name, title and licence details are shown from your profile. AirSENS only checks that the PIN has at least 4 digits.',
    note: 'Demo sign-off. The flight is saved against your name as the person who logged it.',
  },
  'log.signing': {
    title: 'Signing as',
    what: 'The engineer whose name will go on this entry.',
    see: 'Your own name, job title, licence type and licence number.',
    how: 'Taken from the profile of the person logged in. To sign as someone else, they must log in themselves.',
  },

  /* ---------------- Raise Defect ---------------- */
  'defect.page': {
    title: 'Raise Defect',
    what: 'A form for reporting a fault on an aircraft. You fill in what is wrong and how serious it is, and AirSENS works out how fast it has to be fixed.',
    see: 'Four things to fill in: the ATA chapter, a description, the severity, and a tick box for safety-critical. A coloured box at the bottom updates as you change them.',
    how: 'When you press Raise Defect, AirSENS saves the defect against the aircraft with its MEL category. It then shows up in Open Defects, on the MEL page and on the Command Deck.',
  },
  'defect.ata': {
    title: 'ATA Chapter',
    what: 'ATA chapters are the standard way the whole aviation world numbers the systems on an aeroplane. For example 21 is Air Conditioning, 32 is Landing Gear and 72 is Engine.',
    see: 'A list. Pick the system where the fault is.',
    how: 'Saved with the defect so you can later see which systems give you the most trouble.',
  },
  'defect.desc': {
    title: 'Description',
    what: 'Your own words about what is wrong. Be clear, because the engineer who fixes it will read this.',
    see: 'A text box. It cannot be left empty.',
    how: 'Saved exactly as you type it. AirSENS does not read the words to decide the category. The category comes only from the severity and the safety-critical box below.',
  },
  'defect.severity': {
    title: 'Severity',
    what: 'How bad the fault is. Minor is small and does not affect flying. Major is a real problem that needs fixing soon. Critical is serious.',
    see: 'Three buttons. The highlighted one is selected.',
    how: 'Severity feeds the category: Critical gives MEL Category B, Major gives Category C, and Minor gives Category D. The safety-critical box can override this.',
  },
  'defect.safety': {
    title: 'Safety-critical system',
    what: 'Tick this when the fault is in something the aircraft cannot safely fly without.',
    see: 'A tick box with a red shield. When it is ticked, the box at the bottom goes straight to Category A.',
    how: 'A ticked box always gives MEL Category A, whatever the severity is. Category A sets the aircraft to AOG (grounded).',
  },
  'defect.mel': {
    title: 'Auto-classified as (MEL Category)',
    what: 'MEL stands for Minimum Equipment List. It is the approved list of things that may be broken while an aircraft still flies, and for how long. The category is the deadline for fixing the fault.',
    see: 'A coloured box that changes live as you choose the severity. Category A is red, B is amber, C is cyan and D is blue. Under it you see how long you have to rectify, meaning fix, the fault.',
    how: 'A: no time allowed, the aircraft is grounded until it is fixed. B: 3 days. C: 10 days. D: 120 days. The category is worked out from the severity and the safety-critical box, as described above.',
  },
};
