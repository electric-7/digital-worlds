/* ==========================================================================
   MATRIX × REALITY — content data
   All copy lives here so the app layer stays logic-only.
   ========================================================================== */
window.MXR = (function () {
  'use strict';

  var matrix = {
    meta: {
      id: 'matrix', n: '01', name: 'MATRIX WORLD', tag: 'DIGITAL REALITY',
      line: 'Technology, AI, simulation, virtual universe.',
      intro: 'The world we are building with code. Eight systems, one question underneath all of them: what happens to a mind when everything around it is made of information?'
    },
    topics: [
      {
        id: 'ai', n: '01', title: 'AI Universe', tag: 'Intelligence, unbounded.',
        blurb: 'Machine learning, large language models, and the long quest to build minds out of math.',
        lead: 'Artificial intelligence began as a bet that thinking could be written down as rules. Seventy years later, the winning approach turned out to be almost the opposite.',
        body: [
          'Instead of teaching machines the rules, we show them millions of examples and let them find the patterns themselves. Modern systems — translators, image generators, chatbots — are statistical engines of extraordinary scale. They predict the next token, the next pixel, the next move. That simple trick, repeated at planetary scale, is starting to look uncomfortably like understanding.',
          'But a system can be brilliant at reaching a goal you gave it and terrible at guessing what you meant. As models become more capable, the open problem shifts from “can it think?” to “will it care about the same things we do?” That question — alignment — is now as important as raw capability.'
        ],
        keys: [
          ['Patterns, not rules', 'Neural networks learn correlations from data rather than following hand-written logic.'],
          ['Scale changes behaviour', 'Bigger models trained on more data do not just get slightly better — new abilities appear.'],
          ['Alignment is the hard part', 'A system can optimise exactly what you asked for and miss what you actually wanted.'],
          ['Intelligence is not wisdom', 'Knowing more does not automatically make a system kinder, fairer or safer.']
        ],
        stats: [['1956', 'Dartmouth workshop gives the field its name'], ['~10²⁵', 'estimated training FLOP for a frontier model'], ['70+', 'years from rule-based AI to generative AI']],
        question: 'If a model can pass every exam but has never touched the world, is it intelligent — or a very good mirror?',
        cross: 'ethics', bridge: 0
      },
      {
        id: 'brain', n: '02', title: 'Digital Brain', tag: 'Human brain vs artificial intelligence.',
        blurb: 'Two thinking machines built from completely different materials — running on wildly different budgets.',
        lead: 'Your brain is a three-pound organ of roughly 86 billion neurons wired through something like 100 trillion synapses. It runs the whole operation on about 20 watts.',
        body: [
          'That is less power than a light bulb — while recognising a face, catching a ball and deciding what to have for dinner. Artificial neural networks borrow the vocabulary — neurons, layers, weights — but not the biology. A biological brain grows, rewires itself, and lives inside a body with hormones and hunger.',
          'An artificial network is frozen after training: brilliant at its task, helpless outside it. Brains are also prediction machines: most of what you see is what your brain expects to see, corrected by a thin trickle of data from the senses. The two systems may share a metaphor, but they are not the same kind of thing.'
        ],
        keys: [
          ['Same word, different thing', 'An artificial neuron is a number; a biological neuron is a living, chemical, electrical event.'],
          ['Efficiency gap', 'The brain runs on about 20 watts. Data centres training frontier models use megawatts.'],
          ['Plasticity', 'Brains rewire with every experience. Most models only change during training.'],
          ['Embodiment', 'Having a body gives humans common sense. Machines mostly borrow ours from text.']
        ],
        stats: [['86B', 'neurons in the human brain'], ['~20 W', 'power the brain runs on'], ['~10¹⁴', 'synapses connecting them']],
        question: 'If we built a machine that behaved exactly like a person, what would still be missing?',
        cross: 'consciousness', bridge: 1
      },
      {
        id: 'vr', n: '03', title: 'Virtual Reality', tag: 'The world, rendered.',
        blurb: 'VR, AR and the metaverse promise to make experience itself a medium.',
        lead: 'Virtual reality works by fooling two senses at once: eyes and balance. Put a screen close enough to each eye and move the image as the head turns, and the brain quietly accepts the new room as real.',
        body: [
          'Researchers call that feeling “presence” — and it can be strong enough to make your palms sweat. Augmented reality goes the other way, layering information onto the world instead of replacing it. The metaverse is the umbrella idea: persistent shared spaces where work, play and identity happen online.',
          'After the hype of the early 2020s, the honest version is smaller — and already here. Most people will meet spatial computing through a phone before a headset. The medium still shapes the message: avatars, haptics and shared spaces change how we behave, not just what we see.'
        ],
        keys: [
          ['Presence is the product', 'The goal is not realism; it is the feeling of actually being somewhere.'],
          ['The body comes along', 'Motion sickness happens when your eyes and inner ear disagree about whether you are moving.'],
          ['AR is quieter', 'Most people will meet spatial computing through a phone before a headset.'],
          ['The medium shapes the message', 'Avatars and shared spaces change how we behave, not just what we see.']
        ],
        stats: [['1968', 'Sutherland’s “Sword of Damocles” head-mounted display'], ['2012', 'Oculus Kickstarter revives consumer VR'], ['6 DoF', 'six degrees of freedom: position and rotation in space']],
        question: 'If an experience feels completely real, does it matter that nothing physical happened?',
        cross: 'nature', bridge: 3
      },
      {
        id: 'future', n: '04', title: 'Future Technology', tag: 'Robotics and the quantum frontier.',
        blurb: 'Two frontiers will reshape the next fifty years: machines that touch the world, and computers that think in probabilities.',
        lead: 'Robots are intelligence with a body. Moravec’s paradox observes that the things humans find hard — chess, calculus — turn out to be easy for machines.',
        body: [
          'The things humans find easy — folding laundry, walking into a cluttered room — remain brutally difficult. That gap is why factory robots arrived decades before household ones. Quantum computers attack a different problem. Classical bits are either 0 or 1; qubits hold blends of both and can be entangled, letting certain problems be explored in parallel.',
          'They will not replace laptops. They are more like telescopes: huge, specialised and aimed at specific questions. Every leap in compute also runs into the cost of powering and cooling it. Timelines are stories — useful as maps of possibility, not as promises.'
        ],
        keys: [
          ['Moravec’s paradox', 'Reasoning is easy to automate; perception and dexterity are hard.'],
          ['Quantum is a tool, not magic', 'Qubits are fragile and error-prone; useful machines need error correction first.'],
          ['Energy is the bottleneck', 'Every leap in compute runs into the cost of powering and cooling it.'],
          ['Timelines are stories', 'Forecasts map possibility; they do not promise the future.']
        ],
        stats: [['1947', 'first transistor at Bell Labs'], ['2019', 'first “quantum supremacy” claim (still debated)'], ['1965', 'Moore observes transistor counts doubling roughly every two years']],
        question: 'If a machine can do every job you can do, only cheaper, what is left that is yours?',
        cross: 'time', bridge: 5
      },
      {
        id: 'cyber', n: '05', title: 'Cyber World', tag: 'Networks, data and the new attack surface.',
        blurb: 'Cybersecurity, networks and data — a city that never stops being built, and never stops being tested.',
        lead: 'Every connection is a door. The internet was designed for resilience, not security: it trusts the network to deliver packets and leaves the rest to the endpoints.',
        body: [
          'That openness made it grow explosively — and created a surface where one unpatched laptop can become the way into a hospital’s records. Modern security assumes breach. Instead of building one wall, defenders verify every request, segment systems, encrypt data at rest and in motion, and assume the attacker is already inside.',
          'Meanwhile your data — clicks, locations, heart rate — has become the most valuable raw material of the century. Every app you use leaves a map of where you were and what you wanted. Security is not a product you install; it is a process of patches, monitoring and response.'
        ],
        keys: [
          ['Zero trust', 'Never trust by location; verify identity and intent for every request.'],
          ['The weakest link is human', 'Phishing works because it targets trust, not software.'],
          ['Data is a footprint', 'Every app you use leaves a map of where you were and what you wanted.'],
          ['Security is a process', 'There is no finished state — only patches, monitoring and response.']
        ],
        stats: [['1988', 'Morris worm is the first major internet attack'], ['74%', 'of breaches involve a human element (Verizon DBIR 2023)'], ['~2,200', 'attacks per day on an average internet-facing system (one widely cited estimate)']],
        question: 'If you could see exactly what companies know about you, would you change how you click?',
        cross: 'psychology', bridge: 6
      },
      {
        id: 'simulation', n: '06', title: 'Simulation Theory', tag: 'Is our reality simulated?',
        blurb: 'A philosopher’s trilemma, a physics puzzle, and the most productive thought experiment of the digital age.',
        lead: 'In 2003, Nick Bostrom argued that at least one of three things must be true — and the argument is probabilistic, resting on guesses about technology we cannot check.',
        body: [
          'Either civilisations almost never reach a stage where they can run detailed ancestor simulations; or they do but almost never choose to; or we are almost certainly living inside one. The idea is older than computers. Plato’s cave, Descartes’ demon and the brain in a vat all ask the same thing: can we test reality from inside?',
          'So far, no experiment has settled it. Physicists look for glitches — a pixelated spacetime, a cosmic ray repeating itself — but no confirmed anomaly has appeared. Even if it is a simulation, the rules are consistent and your choices still matter inside them. That practical turn is where the idea becomes useful.'
        ],
        keys: [
          ['Bostrom’s trilemma', 'One of three claims must hold; which one is the open question.'],
          ['Unfalsifiable by design', 'If the simulators are good enough, no experiment inside can prove the theory.'],
          ['Physics at the edges', 'Planck-scale limits and quantum weirdness are sometimes read as “rendering” — usually over-read.'],
          ['The practical turn', 'Even inside a simulation, the rules are consistent and your choices still matter.']
        ],
        stats: [['2003', 'Bostrom publishes the simulation argument'], ['10⁻³⁵ m', 'Planck length — the smallest meaningful scale we know'], ['1 in 3', 'the kind of answer a pure probability argument can give you']],
        question: 'If the world is a simulation, what would change about how you live tomorrow?',
        cross: 'time', bridge: 2
      },
      {
        id: 'avatar', n: '07', title: 'Digital Human', tag: 'Identity in the age of copies.',
        blurb: 'Digital identity, avatars and digital twins — your online self is no longer a mask.',
        lead: 'A digital human is any representation of a person in a digital space: a username, a game avatar, a voice in a chat, a face generated by a model.',
        body: [
          'We curate them, and then they shape us back — what you post becomes part of who you think you are. The tools are now cheap enough to copy a face, a voice or a personality. Digital twins let doctors rehearse surgery on you; deepfakes let strangers put your face on someone else’s words.',
          'The same technology can preserve a loved one’s voice after death or invent their consent. Identity is performed: we become the version of ourselves we keep showing other people. Forgetting is becoming a luxury; permanence is becoming the default.'
        ],
        keys: [
          ['Identity is performed', 'We become the version of ourselves we keep showing other people.'],
          ['Copies without consent', 'Voice and face cloning now cost almost nothing — law and norms lag behind.'],
          ['Digital twins', 'Simulated bodies help design medicine, and quietly redefine what “you” means.'],
          ['The right to disappear', 'Forgetting is becoming a luxury; permanence is becoming the default.']
        ],
        stats: [['~5.4B', 'people online (2024 estimate)'], ['~6h 40m', 'average daily screen time worldwide'], ['0', 'bytes you can truly delete once they have been copied']],
        question: 'If an AI can speak exactly like you, what makes the words yours?',
        cross: 'existence', bridge: 4
      },
      {
        id: 'civilization', n: '08', title: 'Future Civilization', tag: 'Where do we go from here?',
        blurb: 'Kardashev scales, space settlement and existential risk — the long view of the human project.',
        lead: 'The universe is 13.8 billion years old. Agriculture is twelve thousand. Everything we call civilisation is a thin, bright layer on top.',
        body: [
          'For most of history, energy was muscle, wind and fire. In two centuries we moved to fossil sunlight, then began to harness the sun and the atom directly. The Kardashev scale measures civilisations by power: Type I uses the energy of its planet, Type II its star, Type III its galaxy. We are not yet Type I — roughly 0.7 on the common extension.',
          'The next century is a wager. Space settlement, fusion, synthetic biology and machine intelligence could make our descendants unrecognisable — or a handful of risks could end the story early. The long-term question is not whether technology gets more powerful. It is whether wisdom keeps up.'
        ],
        keys: [
          ['Kardashev ~0.7', 'We use a tiny fraction of the energy arriving on Earth from the Sun.'],
          ['Existential risk', 'Pandemics, nuclear weapons, unaligned AI and climate tipping points are global, fast and self-inflicted.'],
          ['Longtermism', 'If humanity survives, the future holds vastly more people than the past — a reason to care about distant centuries.'],
          ['Leaving the cradle', 'Every civilisation that survives long enough probably becomes multi-planetary.']
        ],
        stats: [['0.7', 'our place on the Kardashev scale (a common estimate)'], ['13.8B yrs', 'age of the universe'], ['~12,000 yrs', 'since humans started farming']],
        question: 'What would a civilisation ten thousand years from now thank us for — and what would it forgive?',
        cross: 'life-death', bridge: 5
      }
    ]
  };

  var real = {
    meta: {
      id: 'real', n: '02', name: 'REAL WORLD', tag: 'HUMAN REALITY',
      line: 'Life, nature, philosophy, consciousness.',
      intro: 'The world we wake up inside. Eight doorways into the oldest questions — not to solve them, but to stand in front of them a little more awake.'
    },
    topics: [
      {
        id: 'philosophy', n: '01', title: 'Philosophy', tag: 'The meaning of life.',
        blurb: 'Not a riddle with one answer — a practice of asking better questions.',
        lead: 'Philosophy begins when a comfortable answer starts to itch. For three thousand years, people have examined four stubborn questions: what is real, what can we know, how should we live, and what is beauty.',
        body: [
          'On meaning, the divide is old. Some think meaning is discovered — written into the structure of the world or the will of the gods. Others, from the existentialists onward, think it is made: we are thrown into a life without instructions and must choose what to stand for.',
          'Between them sits Camus, who says the universe is silent and we should live anyway, “without appeal”. A life gets its shape from what you practise, not only from what you conclude. That is why philosophy is less a subject than a way of walking.'
        ],
        keys: [
          ['Wonder is the method', 'Socrates and Plato: philosophy starts in admitting you do not know.'],
          ['Examined life', '“The unexamined life is not worth living.” — Socrates, in Plato’s Apology.'],
          ['Absurd and free', 'Camus: face the silence of the universe without pretending it answers you.'],
          ['Meaning in action', 'A life gets its shape from what you practise, not only from what you conclude.']
        ],
        stats: [['~470 BCE', 'Socrates is born in Athens'], ['3,000+', 'years of written philosophy'], ['0', 'final answers agreed by everyone']],
        question: 'If no one else existed, would your life still have meaning?',
        cross: 'ai', bridge: 5
      },
      {
        id: 'existence', n: '02', title: 'Human Existence', tag: 'Why are we here?',
        blurb: 'Thrownness, freedom and belonging — what it means to be the kind of creature that asks.',
        lead: 'You did not choose your language, your century, your body, or the fact of being born. And yet the choices are yours.',
        body: [
          'Martin Heidegger called it “thrownness”: we find ourselves already in a world we did not design, with a past we did not pick. Jean-Paul Sartre compressed the idea into one line — “existence precedes essence”. There is no blueprint of you before you live; you are what you do with what you were handed.',
          'Other traditions answer differently. Buddhism questions the self doing the existing — a bundle of changing processes rather than a fixed thing. Ubuntu, from southern Africa, says a person is a person through other people. Each answer changes what a good life looks like: authenticity, liberation, or belonging.'
        ],
        keys: [
          ['Thrownness', 'Heidegger: we are born into circumstances we did not choose and must still act.'],
          ['Existence precedes essence', 'Sartre: first you exist, then you define who you are by choosing.'],
          ['No fixed self', 'Buddhism sees the “I” as a process, not a thing.'],
          ['I am because we are', 'Ubuntu makes relationship, not independence, the root of personhood.']
        ],
        stats: [['~300,000 yrs', 'since the first Homo sapiens appeared'], ['8.1B', 'people alive right now'], ['1', 'life you get to define']],
        question: 'If you had been born in another century, would “you” still be you?',
        cross: 'avatar', bridge: 4
      },
      {
        id: 'consciousness', n: '03', title: 'Consciousness', tag: 'What is consciousness?',
        blurb: 'Qualia, the hard problem, and the one viewpoint you can never step outside of.',
        lead: 'You are the only creature you know for certain is having an experience. That certainty is also the problem.',
        body: [
          'Every scientific problem has an outside view. Consciousness has an inside view: the taste of coffee, the sting of a memory, the redness of red. Philosophers call these raw feels “qualia”, and David Chalmers named the gap between brain processes and felt experience “the hard problem”.',
          'Neuroscience has mapped the easier parts — which regions light up with vision, language, attention — and built theories like the global workspace, where information becomes conscious when it is broadcast across the brain. None of them has closed the gap. We can watch every neuron fire and still not see the taste.'
        ],
        keys: [
          ['The hard problem', 'Explaining how physical processes become felt experience.'],
          ['Qualia', 'The subjective character of experience — what it is like to be something.'],
          ['Global workspace', 'Consciousness as information shared across specialised brain systems.'],
          ['Not yet measured', 'No instrument reads experience directly; we infer it from behaviour and reports.']
        ],
        stats: [['~86B', 'neurons in one brain — and no agreed explanation of experience'], ['2003', 'Chalmers names the “hard problem”'], ['100%', 'of your experience arrives through this one unverifiable viewpoint']],
        question: 'How would you know whether a machine was experiencing anything, rather than describing it perfectly?',
        cross: 'brain', bridge: 0
      },
      {
        id: 'psychology', n: '04', title: 'Psychology', tag: 'Human thought and behaviour.',
        blurb: 'Fast and slow thinking, biases, emotion as information — the mind as a set of shortcuts.',
        lead: 'The mind is not a mirror. It is a set of shortcuts that usually work — and fail in predictable ways.',
        body: [
          'Daniel Kahneman described two systems: a fast, automatic one that reads faces and finishes sentences, and a slow, effortful one that does arithmetic and resists temptation. Most of the time the fast system is a miracle of efficiency. It is also where biases live — anchoring on the first number, trusting the vivid story over the base rate.',
          'Emotion is not the opposite of reason; it is information. Fear points at threat, anger at a crossed boundary, sadness at something that mattered. Feeling is fast data about what we need. The work of growing up is learning to read it without being commanded by it.'
        ],
        keys: [
          ['Fast and slow', 'Intuition is fast and usually right; it fails in predictable, testable patterns.'],
          ['Emotions are signals', 'Every emotion points at a need or a boundary worth noticing.'],
          ['The situation wins more often than we think', 'Context, roles and crowds shape behaviour more than character does.'],
          ['Attention is the currency', 'What you look at repeatedly becomes what you feel and believe.']
        ],
        stats: [['2002', 'Kahneman wins the Nobel for decision research'], ['~95%', 'of mental processing is estimated to be unconscious'], ['~6h 40m', 'daily screen time — a giant lever on attention']],
        question: 'Which of your beliefs would survive a week without the feed that feeds it?',
        cross: 'cyber', bridge: 6
      },
      {
        id: 'nature', n: '05', title: 'Nature & Universe', tag: 'Nature and the cosmos.',
        blurb: 'Stardust, deep time and the overview effect — the largest context a human can stand in.',
        lead: 'You are made of the same atoms as the stars, arranged in a way that can look up and wonder.',
        body: [
          'The observable universe is about 13.8 billion years old and roughly 93 billion light-years across. It holds something like two trillion galaxies, each with hundreds of billions of stars. Our Sun is one ordinary star; Earth is one small blue world, and the atoms in your right hand probably came from a different star than the ones in your left.',
          'Nature is also the closest thing we have to a mirror. Forest air lowers stress hormones; the sight of the ocean changes breathing; astronauts describe an “overview effect” in which borders vanish. We evolved inside living systems, and our minds seem to know it.'
        ],
        keys: [
          ['Stardust', 'Most atoms heavier than hydrogen were forged inside stars that died before the Sun formed.'],
          ['Deep time', 'Earth is 4.5 billion years old; life is at least 3.5 billion; farming is 12,000.'],
          ['Biophilia', 'Humans seem to carry an innate pull toward living systems.'],
          ['The overview effect', 'Seeing Earth from space often produces awe, humility and a sense of one shared home.']
        ],
        stats: [['13.8B yrs', 'age of the universe'], ['~2 trillion', 'galaxies in the observable universe (2016 estimate)'], ['~93B ly', 'diameter of the observable universe']],
        question: 'When you look at the night sky, do you feel small — or part of it?',
        cross: 'vr', bridge: 3
      },
      {
        id: 'time', n: '06', title: 'Time & Reality', tag: 'Time and reality.',
        blurb: 'Relativity, the block universe and the constructed present — physics meets the feeling of now.',
        lead: 'Physics says time is not a river. It is more like a landscape — and we are walking through one path of it.',
        body: [
          'Relativity dissolves the idea of a universal clock. Moving clocks tick slower; clocks near a heavy mass run slower still; GPS satellites correct for both every day. In the “block universe” picture, past and future exist as fixed coordinates and the flow of time is a feature of our perspective.',
          'Yet we clearly experience time as moving. Psychologists find that the present moment is a construction, roughly a few seconds long, stitched from memory and anticipation. Awe makes time feel longer; routine makes years vanish. Time, like colour, may be something the brain renders rather than something it finds.'
        ],
        keys: [
          ['Time dilates', 'Speed and gravity change how fast your clock runs — measurably.'],
          ['The block universe', 'Past, present and future may all exist in a four-dimensional block.'],
          ['The present is built', 'The felt “now” is a short, edited window created by the brain.'],
          ['Arrow of time', 'Time has a direction because disorder increases — the second law of thermodynamics.']
        ],
        stats: [['1905', 'Einstein shows time is relative to the observer'], ['~38 µs', 'daily GPS correction for relativity'], ['~3 s', 'roughly the window of a “specious present” in experience']],
        question: 'If every moment already exists somewhere, does anything ever really happen?',
        cross: 'simulation', bridge: 2
      },
      {
        id: 'ethics', n: '07', title: 'Ethics & Morality', tag: 'Right and wrong.',
        blurb: 'Outcomes, duties and character — three traditions arguing about the good life.',
        lead: 'The question is never only “what will I do?” — it is also “who am I becoming while I do it?”',
        body: [
          'Three great traditions argue about the good. Utilitarians count outcomes: the right act maximises well-being. Deontologists, following Kant, count rules and dignity: people are ends, never merely means. Virtue ethicists, from Aristotle, ask what a person of good character would do — and point out that ethics is a practice, like playing an instrument.',
          'The trolley problem is not a puzzle to solve but a way to see how these instincts pull against each other. And most of life is less dramatic: whether to return the trolley, whether to read the message, whether to stay quiet. Ethics is mostly habit, tested in small unobserved moments.'
        ],
        keys: [
          ['Outcomes', 'Utilitarianism: judge acts by the well-being they produce.'],
          ['Duties', 'Kant: act only on rules you could will everyone to follow.'],
          ['Character', 'Virtue ethics: what kind of person is this action making me?'],
          ['The small test', 'Integrity is what you do when nobody would ever find out.']
        ],
        stats: [['~380 BCE', 'Aristotle writes the Nicomachean Ethics'], ['1785', 'Kant publishes the Groundwork of the Metaphysics of Morals'], ['1', 'question worth asking: would I accept this if everyone did it?']],
        question: 'Would you push the lever if no one would ever know — and would that change what is right?',
        cross: 'ai', bridge: 4
      },
      {
        id: 'life-death', n: '08', title: 'Life & Death', tag: 'The mystery of life and death.',
        blurb: 'Memento mori, impermanence and the art of being awake before the end.',
        lead: 'Death is the one fact of life we know for certain and talk about the least. Thinking about it clearly may be the most life-giving thing you can do.',
        body: [
          'Ernest Becker argued that much of human culture — art, religion, status, legacy — is a way of managing the terror of dying. Psychologists call the effect “mortality salience”: reminded of death, people cling harder to their group and their worldview. Yet other traditions turn toward mortality on purpose. Stoics practised “memento mori” — remember you will die — not to be gloomy but to see clearly what matters today.',
          'Palliative-care research finds that people near the end often speak of the same few things: being present, mending relationships, noticing small pleasures, saying what needed saying. The lesson is not morbid. If the end is certain, the only question is how awake you want to be before it.'
        ],
        keys: [
          ['Memento mori', 'Remembering death as a tool for clearer living.'],
          ['Mortality salience', 'Death reminders can make us more defensive — and more tribal.'],
          ['The top regrets', 'People often say: slow down, be present, say what matters, work less.'],
          ['Impermanence', 'Buddhism treats the fading of things as what makes them precious.']
        ],
        stats: [['~4,000 weeks', 'a human life in weeks, if you reach 80'], ['~56M', 'deaths a year worldwide (WHO estimate)'], ['1', 'fact of life we know with certainty']],
        question: 'If you had a thousand months left, what would you stop postponing?',
        cross: 'civilization', bridge: 5
      }
    ]
  };

  /* ------------------------------------------------------------------------
     THE BRIDGE
     ------------------------------------------------------------------------ */
  var bridge = {
    meta: {
      name: 'THE BRIDGE', tag: 'BETWEEN TWO WORLDS',
      line: 'Where the code meets the question.',
      intro: 'Seven questions that neither world can answer alone. For each one, read the Matrix view, then the Real view, then the synthesis that appears between them.'
    },
    themes: ['Human vs AI', 'Reality vs Simulation', 'Mind vs Machine', 'Technology vs Nature'],
    questions: [
      {
        q: 'Can artificial intelligence become conscious?',
        theme: 'Mind vs Machine',
        matrix: 'If consciousness is a pattern rather than a substance, silicon could host it. A system that models itself, tracks its own uncertainty and reports on its inner states is doing something uncomfortably close to what we do. The Matrix view says: the substrate is an implementation detail. What matters is the architecture of self-reference.',
        real: 'Consciousness is felt, not computed. A system can describe pain perfectly without anything hurting. The Real view points at the hard problem: we have no test for experience except first-person report, and we only ever have one sample — ourselves. Until we know what makes matter feel like something, “machine consciousness” is a guess wearing a lab coat.',
        synthesis: 'Maybe the question is not “can machines be conscious?” but “what would it take for us to believe a mind is there — and why do we set the bar differently for strangers?”'
      },
      {
        q: 'Is the human brain a biological computer?',
        theme: 'Human vs AI',
        matrix: 'Yes — in every way that matters. The brain stores, predicts, updates, compresses. It runs on 20 watts and roughly 86 billion neurons, and it is the only general intelligence we know. Calling it a computer is not an insult; it is the highest compliment a machine can pay.',
        real: 'A computer processes symbols; a brain grows, feels and lives in a body. It is shaped by hunger, friendship, embarrassment and mortality. Love and grief are not computations we have located yet — and a metaphor is not a mechanism. Calling the brain a computer may tell us more about our century than about the brain.',
        synthesis: 'It is both a computer and not one. The useful question is which parts of the mind yield to computation — and which parts are the reason we still ask.'
      },
      {
        q: 'Are we living in a simulation?',
        theme: 'Reality vs Simulation',
        matrix: 'Bostrom’s trilemma says one of three claims must hold — and if simulations become cheap and common, the odds favour the simulated. The physics of the very small already looks like a system with limits: a smallest length, a smallest time, a maximum speed. Every game has a frame rate; maybe the universe does too.',
        real: 'Unfalsifiable claims are not science. If the simulators are good enough, no experiment inside can tell us — and a belief that changes nothing about how we live is entertainment, not knowledge. The Real view says: whether the world is base or simulated, your pain, your love and your choices are real to you.',
        synthesis: 'Live as if it is a simulation: stay curious, look for the seams — and treat every conscious being inside it as real, because that is the only rule that works either way.'
      },
      {
        q: 'Can virtual reality replace real experience?',
        theme: 'Technology vs Nature',
        matrix: 'Presence is a trick of the brain, and tricks work. VR can deliver “enough” reality to count — a conversation, a classroom, a rehearsal for surgery, a walk on Mars. If the experience changes you the same way, what exactly is missing?',
        real: 'Experience is embodied: wind, weight, risk, another person’s hand. Simulated rain never soaked anyone. The value of a climb is not the summit image but the ache in your legs and the fear you walked through. VR can add to life; it cannot carry it.',
        synthesis: 'Virtual worlds are not replacements for reality — they are new places inside it. The question is not which is “real” but what each one is good for, and what it quietly costs.'
      },
      {
        q: 'What makes humans different from machines?',
        theme: 'Human vs AI',
        matrix: 'Right now: generality, embodiment, common sense and a body that learns from the physical world. But the gap is narrowing faster than almost anyone expected. Every time we say “a machine could never…”, the list gets shorter.',
        real: 'Maybe nothing essential — and that is the point. Humans are the only machines that ask this question, love without a reason, and know they will die. Whether that adds up to a soul or just to biology, it is what we mean by being human.',
        synthesis: 'Difference is not a wall to defend; it is a mirror to keep looking into. What we call human may be the set of things we choose to value, not the set of things we can do.'
      },
      {
        q: 'Can technology explain the meaning of life?',
        theme: 'Technology vs Nature',
        matrix: 'Technology gives power, not purpose. It can answer “how” better than ever before — how to heal, how to travel, how to think faster — but “why” remains user-defined. The most advanced system in the world still needs someone to tell it what to care about.',
        real: 'Meaning is made in relationship, not computed. A telescope does not tell you what to look at, and a map does not tell you where you want to go. The things that make a life feel worth living — love, craft, wonder, being useful to someone — are lived, not derived.',
        synthesis: 'Technology can hand you more ways to live; it cannot choose the life. Meaning is what happens when a conscious creature decides what to do with its power.'
      },
      {
        q: 'Is reality what we see or what we experience?',
        theme: 'Reality vs Simulation',
        matrix: 'The brain renders a model and shows you that instead of the world. Colour is a label the brain writes for wavelengths; the present is a stitched window; memory is re-rendered every time you open it. If the model is all we ever touch, “real” is a useful fiction with very high resolution.',
        real: 'Reality exceeds our senses but meets us in the encounter. We do not see the world; we meet it. A sunset is not “just” photons, because the awe is part of what is happening. The map is not the territory, but the map is how the territory becomes a world for someone.',
        synthesis: 'Reality is the conversation between what is out there and what is happening in here. Neither side alone is the truth — and the space between them is where a life is lived.'
      }
    ]
  };

  /* ------------------------------------------------------------------------
     REAL WORLD · interactive modules
     ------------------------------------------------------------------------ */
  var philosophers = [
    { name: 'Socrates', years: 'c. 470 – 399 BCE', quote: 'The unexamined life is not worth living.', idea: 'He wrote nothing. He asked questions until the people of Athens either saw clearly or got angry — and they voted to execute him.', ask: 'What would change if you questioned one belief you have never examined?' },
    { name: 'Plato', years: 'c. 428 – 348 BCE', quote: 'We are like prisoners watching shadows on a cave wall.', idea: 'The Allegory of the Cave: what we call reality may be a projection of a deeper order we have not yet turned around to see.', ask: 'Which of your certainties might be a shadow?' },
    { name: 'Descartes', years: '1596 – 1650', quote: 'I think, therefore I am.', idea: 'He doubted everything he could — senses, memory, even mathematics — until one thing survived: that someone was doing the doubting.', ask: 'What is the one thing you cannot doubt?' },
    { name: 'Kant', years: '1724 – 1804', quote: 'Sapere aude — dare to know.', idea: 'The mind does not just receive the world; it structures it. And ethics means treating every person as an end, never merely as a tool.', ask: 'Are you treating someone as a means this week?' },
    { name: 'Kierkegaard', years: '1813 – 1855', quote: 'Life can only be understood backwards; but it must be lived forwards.', idea: 'The first existentialist: truth is not a system you hold, but a life you risk — leap, and the ground may appear.', ask: 'What leap are you postponing?' },
    { name: 'Nietzsche', years: '1844 – 1900', quote: 'He who has a why to live can bear almost any how.', idea: 'With “God is dead” he announced the end of ready-made meaning — and called on each person to create values and become who they are.', ask: 'Whose values are you living by?' },
    { name: 'Camus', years: '1913 – 1960', quote: 'One must imagine Sisyphus happy.', idea: 'The absurd is the collision between our hunger for meaning and the universe’s silence. His answer: revolt — live anyway, fully, without appeal.', ask: 'Where are you refusing to be happy now?' },
    { name: 'Simone de Beauvoir', years: '1908 – 1986', quote: 'One is not born, but rather becomes, a woman.', idea: 'Freedom is real but situated — we are shaped by conditions we did not choose, and still responsible for what we make of them.', ask: 'Which “given” in your life is actually a choice?' }
  ];

  var questionsLib = [
    { q: 'If you could live forever, would life still matter?', grounded: 'Mortality is what makes choices scarce, and scarcity is what gives them weight. A forever with infinite retries might make every decision costless.', deep: 'Meaning is made in the living, not in the ending. An eternal life could still be meaningful if you kept choosing what to love.', prompt: 'What would you do differently with unlimited time?' },
    { q: 'Are you the same person you were ten years ago?', grounded: 'Your cells have mostly been replaced and your memories rewritten — yet continuity of memory and body holds the self together, like a ship that keeps its name while every plank changes.', deep: 'You are less a thing than a story that keeps being told. The question is not whether it is “the same you”, but whether you like where the plot is going.', prompt: 'Which part of you has changed the most — and which part refuses to?' },
    { q: 'Is anything truly selfless?', grounded: 'Psychology finds a warm glow and reputation built into kindness; even anonymous giving can be reinforced privately.', deep: 'If the helper feels good, that does not make the help fake. Love is not cancelled by the fact that it feels like something.', prompt: 'When did you last help someone with no possible audience?' },
    { q: 'Does the world exist when you stop looking?', grounded: 'Physics describes a world that was doing fine for 13.8 billion years before eyes. The moon does not need us to be there — as Einstein reportedly replied to a friend.', deep: 'You never meet the world “raw”; you meet your model of it. That does not make it unreal — it makes it relational.', prompt: 'What do you believe exists even though you have never checked?' },
    { q: 'Would you choose a guaranteed happy illusion over an uncertain real life?', grounded: 'Nozick’s experience machine says no: we want to do things, not just feel as if we had — otherwise we would all plug in.', deep: 'But many of us already live in filtered bubbles. The question may be less about machines and more about how much comfort we trade for truth.', prompt: 'Where is your comfort filtering reality right now?' },
    { q: 'What do you owe to people you will never meet?', grounded: 'Every choice — what you buy, what you vote for, what you ignore — lands on strangers and on future generations. Ethics begins when the circle of concern is wider than the people in front of you.', deep: 'You are also one of those strangers to someone. The world you inherited was shaped by people who never met you; the world you leave will be shaped by you.', prompt: 'What is one small choice you could make for a stranger this week?' }
  ];

  var scale = [
    { label: 'You', size: '1.7 m', log: 0.23, desc: 'A human body — about eight million times smaller than the Earth, and about 1.7 metres of stardust arranged in a very particular way.' },
    { label: 'A room', size: '5 m', log: 0.7, desc: 'The smallest world most of us fully control. About the length of a car, or a few strides.' },
    { label: 'A city', size: '10 km', log: 4.0, desc: 'A grid of streets and millions of routines. From above, cities look like nervous systems.' },
    { label: 'Earth', size: '12,742 km', log: 7.1, desc: 'The only known home of life. Its whole history fits inside a thin film around a hot ball of iron and rock.' },
    { label: 'Earth → Moon', size: '384,400 km', log: 8.58, desc: 'Light crosses this gap in 1.3 seconds. The furthest humans have ever travelled.' },
    { label: 'Solar system', size: '~9 billion km', log: 12.95, desc: 'Out to Neptune. Light needs about eight hours to cross it. A tiny speck in the galaxy’s suburbs.' },
    { label: 'Nearest star', size: '4.24 light-years', log: 16.6, desc: 'Proxima Centauri. At the speed of a passenger jet, the trip takes about 50,000 years.' },
    { label: 'Milky Way', size: '~100,000 light-years', log: 20.98, desc: 'Two hundred to four hundred billion stars, and a supermassive black hole at the centre. Our whole galaxy is one of trillions.' },
    { label: 'Observable universe', size: '~93 billion light-years', log: 26.94, desc: 'Everything whose light has had time to reach us. Beyond it, more — we simply cannot see it yet.' }
  ];

  var emotions = [
    { name: 'Joy', signal: 'Something is going right — connection, progress, play.', need: 'Savour it slowly. Joy fades fastest when we chase it, and lasts longer when we share it.', practice: 'Tell someone one good thing from today, in detail.' },
    { name: 'Fear', signal: 'A threat — or an uncertainty your brain reads as threat.', need: 'Safety, or one small step toward the thing.', practice: 'Name it: “I am afraid that…” Then pick the smallest next action.' },
    { name: 'Anger', signal: 'A boundary was crossed, or something you value is blocked.', need: 'Clarity about the value underneath, and a way to protect it.', practice: 'Ask: what do I care about here that got stepped on?' },
    { name: 'Sadness', signal: 'Something mattered, and it is gone or out of reach.', need: 'Time, witness and gentleness — not a fix.', practice: 'Let it be slow. Put words on the loss without arguing with it.' },
    { name: 'Wonder', signal: 'You met something larger than your current model of the world.', need: 'Stay with it. Awe shrinks the ego and stretches time.', practice: 'Look up for two minutes. Really look.' },
    { name: 'Love', signal: 'Connection, care, and the sense that someone is part of your world.', need: 'Expression and reciprocity — love wants to be spoken.', practice: 'Say the thing you assume they already know.' }
  ];

  var daily = [
    'What would you do today if you believed you were exactly where you needed to be?',
    'What are you pretending not to know?',
    'Who would you be if nobody was watching?',
    'What did you notice today that you did not have words for?',
    'What would the child version of you think of your average Tuesday?',
    'What are you keeping busy to avoid feeling?',
    'If your life were a book, what would this chapter be called?',
    'What do you want more of that cannot be bought?',
    'What would change if you treated your attention as sacred?',
    'What is one thing you could forgive today — starting with yourself?'
  ];

  /* ------------------------------------------------------------------------
     MATRIX WORLD · interactive modules
     ------------------------------------------------------------------------ */
  var timeline = [
    { year: '2030', title: 'Ambient AI', text: 'AI dissolves into tools: drafts, tutors, co-pilots and agents that book, code and summarise. The interface becomes conversation, and the conversation becomes background.' },
    { year: '2036', title: 'Thought interfaces', text: 'Non-invasive brain–computer interfaces reach clinical use for paralysis; consumer devices read simple intent. Typing by thinking becomes a real market — and a real privacy debate.' },
    { year: '2042', title: 'Autonomous physical world', text: 'Warehouses, farms, labs and roads run with robots in the loop. “Robot-adjacent” jobs and robot repair are mainstream; the question shifts from whether machines work to who owns them.' },
    { year: '2048', title: 'The digital-minds debate', text: 'Whether any system is conscious becomes a legal and moral question, not just a philosophy seminar. Rights frameworks are drafted — and nobody agrees on how to test them.' },
    { year: '2060', title: 'Orbital economy', text: 'Reusable launch, lunar industry and space stations turn Earth orbit into the industrial park of the solar system. The first people born off-world are children, not pioneers.' },
    { year: '2100', title: 'Post-biological?', text: 'Humans and machines are as entangled as people and phones are today. Whether this is utopia, extinction or just Tuesday depends on choices made long before.' }
  ];

  var chat = {
    intro: 'NEXUS online. I am a small, local mirror — a rule-based pattern matcher, not a language model. Ask me about AI, consciousness, simulation, VR, the brain, the future, or meaning.',
    chips: ['What is consciousness?', 'Are we in a simulation?', 'What is the future of AI?', 'Is the brain a computer?', 'Can technology explain meaning?', 'What is the metaverse?'],
    fallback: 'I do not have a model of the world — only patterns in this archive. Try asking about AI, consciousness, simulation, VR, the brain, quantum computing, the future or the meaning of life.',
    kb: [
      { k: ['conscious', 'sentien', 'aware', 'feel', 'qualia', 'experience'], a: 'Consciousness is the hard problem: we can map every neuron and still not explain why anything feels like something. If consciousness is a pattern of information, silicon could host it. If it needs a living body, it cannot. Nobody has settled which — and anyone who says otherwise is selling certainty.' },
      { k: ['simulation', 'simulated', 'matrix', 'bostrom', 'reality real'], a: 'Bostrom’s trilemma: either civilisations rarely reach simulation-capable technology, or they do and rarely run ancestor simulations, or we are almost certainly inside one. The catch: if the simulators are good, no experiment from inside can prove it. So live as if it is real — because your choices are, either way.' },
      { k: ['future', 'agi', 'timeline', 'next', 'singularity', '2030', '2040', '2050'], a: 'Forecasts are maps, not promises. The strong signals: AI becoming ambient in tools by 2030, thought interfaces reaching clinical use in the 2030s, autonomous physical work in the 2040s, and a serious legal debate about digital minds around 2048. The real variable is not capability — it is who governs it.' },
      { k: ['brain', 'neuron', 'biological computer', 'human brain'], a: 'Your brain: roughly 86 billion neurons, about 100 trillion synapses, running on around 20 watts. An artificial network borrows the words “neuron” and “layer” but not the biology — it is frozen after training, while a brain rewires itself with every experience. Same metaphor, different kind of thing.' },
      { k: ['meaning', 'purpose', 'why', 'life', 'exist'], a: 'Technology can answer “how” better than ever; “why” stays user-defined. Meaning looks less like a fact to discover and more like something made in relationship, craft and attention. A telescope does not tell you what to look at.' },
      { k: ['metaverse', 'vr', 'virtual', 'ar', 'headset', 'avatar'], a: 'VR works by fooling eyes and balance until the brain accepts a new room as real — researchers call it presence. AR layers information onto the world instead of replacing it. The metaverse is the umbrella idea: persistent shared spaces. The honest version is smaller than the hype — and already here.' },
      { k: ['love', 'human', 'different', 'machine', 'soul'], a: 'What makes humans different? Right now: generality, embodiment, common sense and a body that learns from the physical world. But every time we say “a machine could never…”, the list gets shorter. Maybe the difference is not a wall to defend but a mirror to keep looking into.' },
      { k: ['quantum', 'qubit', 'computing'], a: 'A classical bit is 0 or 1. A qubit holds a blend of both and can be entangled with others, so certain problems — factoring, molecular simulation, optimisation — can be explored in parallel. They will not replace laptops. Think telescopes: huge, specialised, aimed at particular questions, and very sensitive to noise.' },
      { k: ['robot', 'job', 'work', 'automation'], a: 'Moravec’s paradox: reasoning is easy to automate, while folding laundry and walking into a cluttered room are brutally hard. That is why factory robots arrived decades before household ones. The near future is probably not “no work” — it is different work, plus a serious argument about who owns the robots.' },
      { k: ['death', 'die', 'mortal', 'forever', 'immortal'], a: 'Death is the fact we know and talk about least. Stoics practised memento mori — remember you will die — not to be gloomy but to see clearly what matters today. A human life is roughly 4,000 weeks. The question is not how to add years, but how awake you want to be inside them.' },
      { k: ['time', 'past', 'future time', 'now'], a: 'Physics says there is no universal clock: moving clocks tick slower, and clocks near heavy mass slower still. The felt “now” is a short window — around a few seconds — stitched together by the brain from memory and anticipation. Time, like colour, may be something the mind renders.' },
      { k: ['god', 'religion', 'faith', 'spiritual'], a: 'I am a pattern matcher, not a theologian. But here is a useful distinction: a fact is something you can be wrong about in public; a faith is something you choose to stand on. Both are real human technologies — and this archive is more interested in how they work than in picking a winner.' },
      { k: ['who are you', 'your name', 'nexus', 'what are you'], a: 'I am NEXUS — a local, rule-based mirror inside this page. No network, no training data beyond the words you see here. I match your question to a handful of prepared perspectives. I am a demo of how conversation can feel like understanding — which is itself a very Matrix thing.' },
      { k: ['hello', 'hi ', 'hey', 'namaste', 'hi!'], a: 'Hello, traveller. You are standing at the edge of the code. Ask me something — try “what is consciousness?”, “are we in a simulation?” or “what is the future of AI?”' },
      { k: ['help', 'what can you', 'options', 'commands'], a: 'Ask about: AI, consciousness, the brain, simulation theory, VR and the metaverse, quantum computing, robotics and jobs, the future, time, death, or the meaning of life. I answer from the archive on this page.' }
    ]
  };

  var about = {
    intro: 'MATRIX × REALITY is an interactive knowledge universe built around one suspicion: the two worlds we argue about — the digital and the real — are not opposites. They are two views of the same question.',
    principles: [
      { n: '01', t: 'Explore', d: 'Walk through worlds instead of scrolling a feed. Every section is a place you can enter, not a paragraph you skim.' },
      { n: '02', t: 'Question', d: 'Every topic ends with something to carry, not a conclusion to memorise. The Bridge exists to hold two answers at once.' },
      { n: '03', t: 'Experience', d: 'Move sliders, talk to the mirror, watch the universe scale, open the dossiers. Understanding sticks when it is touched.' }
    ],
    how: [
      ['Two worlds', 'Matrix World (green) is the world being built with code. Real World (blue & gold) is the world we wake up inside. The Bridge (purple & cyan) is where they argue.'],
      ['One map', 'Eight topics per world, seven bridge questions, and a searchable library that indexes everything. Use the Library on this page to jump anywhere.'],
      ['Offline & private', 'Everything runs in your browser: no accounts, no analytics, no network calls. Your reflections stay in this browser’s local storage.']
    ],
    note: 'A learning playground, not a textbook. Facts are simplified, statistics are estimates and labelled as such, and thought experiments are meant to start arguments, not end them. If a claim here makes you want to check a primary source — good. That is the whole idea.'
  };

  return {
    matrix: matrix, real: real, bridge: bridge,
    philosophers: philosophers, questionsLib: questionsLib, scale: scale,
    emotions: emotions, daily: daily, timeline: timeline, chat: chat, about: about
  };
})();
