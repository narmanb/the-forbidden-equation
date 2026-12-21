// Short entries keep each reference page readable on a landscape phone.
export function helpPages(touch) {
  return {
    Play: [
      ['Start', 'Fill the blue basin with Water. Freeze the channel, cross it and Spark the brass relay.'],
      [
        'Move & cast',
        touch
          ? 'Move with the left stick. Tap a tile or drag the right stick and release. Tap that stick to auto-aim.'
          : 'Move with WASD or arrows. Click a point to cast. Hold to repeat. Esc pauses.',
      ],
      [
        'Dodge',
        (touch ? 'Tap the double arrows' : 'Press Space') +
          ' to dash through danger. Wait for the button to brighten before dashing again.',
      ],
      [
        'HP & MP',
        'Red is health. Blue mana refills after each cast cools down. Retry restarts the room. Continue loads its entrance.',
      ],
      [
        'Sandbox',
        'All terms are open. Log shows reactions. Pause to summon foes or reset the lab. Campaign saves stay separate.',
      ],
    ],
    Spells: [
      [
        'Equip',
        (touch ? 'Tap a slot, then the book.' : 'Pick 1–4, press E and use arrows.') +
          ' Choose essence, form and modifier. Equip saves to that slot. Time stops while editing.',
      ],
      [
        'Forms',
        'Bolt hits the first obstacle or target point. Fan sweeps a cone. Orb bursts after a delay. Ward stays where you cast.',
      ],
      [
        'Modifiers',
        'Standard gives a normal dose. Focus hits harder in a narrower area. Spread covers more ground with a weaker dose.',
      ],
      [
        'Sustain',
        'Pay for three pulses up front. Lure enemies into the same spot. The preview shows mana cost, size and strength.',
      ],
      [
        'Unlocks',
        'Archive adds Orb and Focus. Furnace adds Force and Spread. Inversion adds Ward and Sustain.',
      ],
    ],
    Elements: [
      [
        'Water',
        'Fill basins, put out fires and soak foes. Shallow water slows you. Deep channels need an ice bridge.',
        0,
      ],
      [
        'Cold',
        'Freeze water to cross it or cut a circuit. Ice slides. Repeated Cold can freeze a wet enemy.',
        1,
      ],
      [
        'Spark',
        'Charge travels through connected water and metal. Wet foes take extra damage and can be stunned. Step clear first.',
        2,
      ],
      [
        'Heat',
        'Burn roots and oil, melt ice or boil water into scalding steam. If deep ice thaws under you, you return to safe ground.',
        3,
      ],
      [
        'Force',
        'Push crates, foes and water. Light targets fly farther. Try slamming an enemy into a wall or sliding a crate on ice.',
        4,
      ],
    ],
    Objects: [
      [
        'Gold arrow',
        'Follow it to the next objective. Solve the room and defeat its guardians to open the eastern arch.',
      ],
      [
        'Cross & shard',
        'Stand on a green cross to refill health and mana. A gold shard heals you once and reveals a memory.',
      ],
      [
        'Water & wires',
        'Springs refill pools. Charge a brass relay directly or Spark a connected canal or copper track. Metal conducts even under ice.',
      ],
      [
        'Crate & plate',
        'Crates block shots. Push one onto a gold plate or stand there yourself. In the Gardens, water flows only while the plate is held.',
      ],
      [
        'Fire & vents',
        'Fire spreads until fuel runs out. Ash stays spent. Cool the four Furnace vents with Water or Cold. Stone and shelves block shots.',
      ],
    ],
    Physics: [
      [
        'Iron',
        'Silver crates are heavy and conduct charge. Spark magnetizes them briefly, pulling nearby iron crates and Wardens closer.',
      ],
      ['Wood', 'Wooden crates float and burn. Douse them with Water. A burning crate can ignite oil.'],
      [
        'Fractures',
        'Launch a crate at gold cracks with Force. Or Heat a blue pool walled on three sides. Trapped steam breaks weak stone.',
      ],
      [
        'Bridges',
        'An iron crate or wet creature can fill a gap in a circuit. Standing on wet ground can also put you in the circuit.',
      ],
      [
        'Storm Gardens',
        'Fill the wire gap or hold the gold plate. Lightning strikes the rod every six seconds. Glass covers the east wire.',
      ],
    ],
    Foes: [
      ['Sluice Crawler', 'Sidestep its dotted pounce line. Spark the wet trail it leaves behind.', 'crawler'],
      [
        'Furnace Wisp',
        'Dodge slow embers before they ignite oil. Water hits hard. Heat barely hurts it.',
        'wisp',
      ],
      [
        'Copper Warden',
        'Force interrupts its rush and briefly opens its armor. Follow with a strong hit.',
        'warden',
      ],
      [
        'Glass Stalker',
        'Watch the flanks. Slow it with Cold or soak it, then Spark to interrupt the leap.',
        'stalker',
      ],
      [
        'Regulator',
        'Spark a relay for six seconds of exposed core. Dodge between the warning lines. Later volleys mix Heat and Spark.',
        'regulator',
      ],
    ],
  };
}
