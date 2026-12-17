/**
 * ===========================================================================
 *  INVITATION CONFIGURATION  —  the only file you need to edit.
 * ===========================================================================
 *  Text that appears in two languages is written as { en: "...", gu: "..." }.
 *  Every name, date and time on the page (hero, letter, calendar, countdown,
 *  schedule, calendar file, closing) is derived from this object.
 *
 *  Optional sections (dress code, wishes, FAQ, gallery) are hidden
 *  automatically while they have no data.
 * ===========================================================================
 */
window.INVITE_CONFIG = {
  /* ---------- look ---------- */
  theme: "night", // "ruby" (wine, velvet & gold) or "starlight" (near-black, ivory & stars)

  /* ---------- language ---------- */
  defaultLanguage: "en", // guests can switch with the button, or open  ?lang=gu
  languages: ["en"], // English only; add "gu" back to show the language button
  rtlLanguages: [], // e.g. ["ar"] — those languages render right-to-left

  /* ---------- people ---------- */
  couple: {
    groom: { en: "Harkishan", gu: "હરકિશન" },
    bride: { en: "Khyati", gu: "ખ્યાતિ" },
  },
  eventType: { en: "The Wedding of", gu: "લગ્ન પ્રસંગે" },

  /* ---------- time ---------- */
  timeZone: "Asia/Kolkata", // IANA name, used to show every time
  utcOffset: "+05:30", // matching offset, used to build the exact moments
  timeZoneLabel: { en: "All times are India Standard Time (IST)", gu: "બધા સમય ભારતીય માનક સમય (IST) મુજબ" },

  /**
   * The schedule. `day` is YYYY-MM-DD and `time` is 24-hour HH:MM, both in the
   * time zone above. The first event is what the countdown counts down to.
   * Entries without a title are ignored.
   */
  events: [
    {
      day: "2027-01-19", time: "15:00", durationMinutes: 120,
      hindi: "गणेश पूजन",
      title: { en: "Ganesh Pujan", gu: "ગણેશ પૂજન" },
      description: {
        en: "A blessed beginning with prayers, family traditions and love.",
        gu: "પ્રાર્થના, કૌટુંબિક પરંપરાઓ અને પ્રેમ સાથે એક શુભ શરૂઆત.",
      },
    },
    {
      day: "2027-01-19", time: "20:30", durationMinutes: 240,
      hindi: "संगीत · गरबा",
      title: { en: "Sangeet · Garba", gu: "સંગીત · ગરબા" },
      description: {
        en: "An evening of music, dance and celebration with family and friends.",
        gu: "પરિવાર અને મિત્રો સાથે સંગીત, નૃત્ય અને ઉજવણીની એક સાંજ.",
      },
    },
    {
      day: "2027-01-20", time: "16:30", durationMinutes: 90,
      hindi: "जान प्रस्थान",
      title: { en: "Jaan Prasthan", gu: "જાન પ્રસ્થાન" },
      description: {
        en: "The wedding procession sets out with music, dance and joy.",
        gu: "સંગીત, નૃત્ય અને આનંદ સાથે જાન પ્રસ્થાન કરે છે.",
      },
    },
    {
      day: "2027-01-20", time: "18:30", durationMinutes: 60,
      hindi: "स्नेह भोजन",
      title: { en: "Sneh Bhojan", gu: "સ્નેહ ભોજન" },
      description: {
        en: "A meal shared with love, before the wedding ceremony.",
        gu: "લગ્નવિધિ પહેલાં પ્રેમ સાથે વહેંચાતું ભોજન.",
      },
    },
    {
      day: "2027-01-20", time: "19:30", durationMinutes: 150,
      hindi: "हस्तमेलाप · विवाह",
      title: { en: "Hast-Melap · Wedding Ceremony", gu: "હસ્તમેળાપ · લગ્નવિધિ" },
      description: {
        en: "A sacred union of two souls, beginning a beautiful journey together.",
        gu: "બે આત્માઓનું પવિત્ર મિલન, એક સુંદર સફરની શરૂઆત.",
      },
    },
  ],

  /* ---------- venue ---------- */
  venue: {
    name: { en: "Abhilasha Party Plot", gu: "અભિલાષા પાર્ટી પ્લોટ" },
    address: {
      en: "Ring Road, opposite Sheraton Tower, Bharthana, Surat, Gujarat 394107",
      gu: "રિંગ રોડ, શેરાટન ટાવરની સામે, ભરથાણા, સુરત, ગુજરાત 394107",
    },
    city: { en: "Surat · Gujarat", gu: "સુરત · ગુજરાત" },
    mapUrl: "https://maps.app.goo.gl/QhrKwfsbTxGGdvaN6?g_st=iw", // "Open map" button (leave "" to search by address)
    embedUrl: "", // optional: a Google Maps "Embed a map" https://www.google.com/maps/embed?... link
  },

  /* ---------- personal letter ---------- */
  letter: {
    greeting: { en: "Dear {name},", gu: "પ્રિય {name}," }, // {name} = guest name (see `guests`)
    defaultGuest: { en: "Family & Friends", gu: "પરિવારજનો અને મિત્રો" },
    paragraphs: [
      {
        en: "With the blessings of our families and hearts full of joy, we are getting married, and we would love to have you beside us.",
        gu: "અમારા પરિવારોના આશીર્વાદ અને આનંદથી છલકાતા હૃદય સાથે, અમે લગ્નગ્રંથિથી જોડાઈ રહ્યાં છીએ, અને આપ અમારી સાથે હો એવી અમારી હાર્દિક ઇચ્છા છે.",
      },
      {
        en: "Two families, two days of celebration and one big new beginning. Your presence will make every moment more special for us.",
        gu: "બે પરિવારો, ઉજવણીના બે દિવસ અને એક મોટી નવી શરૂઆત. આપની હાજરી અમારા માટે દરેક પળને વધુ ખાસ બનાવશે.",
      },
    ],
    signOff: { en: "With love,", gu: "પ્રેમ સહ," },
  },

  /* ---------- personal links:  index.html?k=KEY  (or  ?to=Any%20Name ) ---------- */
  guests: {
    demo1234: { en: "Guest Name", gu: "મહેમાન" }, // try ?k=demo1234
    "n68y2nz732": { en: "Jenul & Sanskruti", gu: "Jenul & Sanskruti" },
    "2ab1g4qetl": { en: "Jemin", gu: "Jemin" },
    "tz9k0l9t93": { en: "Bhargav & Parita", gu: "Bhargav & Parita" },
  },

  /* ---------- the letter that unrolls for each guest ---------- */
  scrollLetter: {
    dear: "Dear",
    body: "It would mean the world to us to have you beside us. Please come and share the joy of our wedding with us.",
    with: "With love,",
    sign: "Harkishan & Khyati",
  },

  /* ---------- invitation wording (shown in the arched blessing card) ---------- */
  invitation: {
    intro: "With the blessings of our elders, you are invited to the wedding of",
    bride: { name: "Khyati Kotadiya", of: "Daughter of", parents: "Geetaben & Rameshbhai Kanjibhai Kotadiya" },
    groom: { name: "Harkishan Kumbhani", of: "Son of", parents: "Kanchanben & Maganbhai Labhubhai Kumbhani" },
  },

  /* ---------- families ---------- */
  families: {
    title: { en: "With the blessings of our families", gu: "અમારા પરિવારોના આશીર્વાદ સાથે" },
    items: [
      {
        label: { en: "The groom's family", gu: "વર પક્ષ" },
        title: { en: "Kumbhani Parivar", gu: "કુંભાણી પરિવાર" },
        names: { en: "Kanchanben &\nMaganbhai Labhubhai Kumbhani", gu: "કંચનબેન અને\nમગનભાઈ લાભુભાઈ કુંભાણી" },
      },
      {
        label: { en: "The bride's family", gu: "કન્યા પક્ષ" },
        title: { en: "Kotadiya Parivar", gu: "કોટડિયા પરિવાર" },
        names: { en: "Geetaben &\nRameshbhai Kanjibhai Kotadiya", gu: "ગીતાબેન અને\nરમેશભાઈ કાનજીભાઈ કોટડિયા" },
        extra: { label: { en: "Brother & sister-in-law" }, names: { en: "Nilpa &\nSavan Rameshbhai Kotadiya" } },
      },
    ],
  },

  /* ---------- closing ---------- */
  closing: {
    kicker: { en: "Until we meet", gu: "મળીએ ત્યાં સુધી" },
    line: { en: "With the blessings of our elders, we begin seven sacred steps together. Your presence will make them complete.", gu: "વડીલોના આશીર્વાદ સાથે અમે સાત પવિત્ર ફેરા સાથે લઈશું. તમારી હાજરીથી તે સંપૂર્ણ બનશે." },
    signOff: { en: "With love,", gu: "પ્રેમ સહ," },
    regards: {
      en: "With love, the Kotadiya and Kumbhani families",
      gu: "સાદર પ્રણામ સહ કોટડિયા પરિવાર અને કુંભાણી પરિવાર",
    },
  },

  /* ---------- optional sections (leave empty / null to hide) ---------- */

  // Your photographs: { src: "assets/photos/g1.jpg", alt: { en: "...", gu: "..." } }
  // Our story: add milestones here (leave items empty to hide the section).
  // photo is optional, e.g. "assets/photos/lake.jpg"
  story: {
    kicker: { en: "How it began", gu: "શરૂઆત" },
    title: { en: "Our story", gu: "અમારી વાર્તા" },
    items: [
      {
        when: { en: "10 December 2025", gu: "10 ડિસેમ્બર 2025" },
        title: { en: "We met", gu: "અમે મળ્યા" },
        text: { en: "Our families introduced us, and one simple meeting became the start of something beautiful.", gu: "બંને પરિવારોએ અમારી ઓળખાણ કરાવી, અને એક સાદી મુલાકાતથી એક સુંદર શરૂઆત થઈ." },
        photo: "",
      },
      {
        when: { en: "14 December 2025", gu: "14 ડિસેમ્બર 2025" },
        title: { en: "Rupiyo & Shrifal", gu: "રૂપિયો-શ્રીફળ" },
        text: { en: "Just four days later, our families made it official. It was arranged by them, but somewhere along the way, we kept falling for each other.", gu: "ચાર જ દિવસ પછી પરિવારોએ સંબંધ પાક્કો કર્યો. આ બધું પરિવારે ગોઠવ્યું હતું, પણ ધીમે ધીમે અમે એકબીજાના પ્રેમમાં પડતા ગયા." },
        photo: "assets/photos/walk.jpg",
      },
      {
        when: { en: "19–20 January 2027", gu: "19–20 જાન્યુઆરી 2027" },
        title: { en: "Forever begins", gu: "સાથે જીવનની શરૂઆત" },
        text: { en: "And now we would love for you to celebrate the beginning of our forever with us.", gu: "અને હવે અમારા જીવનની આ નવી શરૂઆતમાં આપને સાથે ઉજવવા માટે અમે આમંત્રિત કરીએ છીએ." },
        photo: "",
      },
    ],
  },

  gallery: [
    { src: "assets/photos/lake.jpg", alt: { en: "Harkishan and Khyati by the lake", gu: "હરકિશન અને ખ્યાતિ સરોવર કિનારે" } },
    { src: "assets/photos/garden.jpg", alt: { en: "Harkishan and Khyati in a garden", gu: "હરકિશન અને ખ્યાતિ બગીચામાં" } },
    { src: "assets/photos/brick.jpg", alt: { en: "Harkishan and Khyati by an old brick wall", gu: "હરકિશન અને ખ્યાતિ ઈંટની દીવાલ પાસે" } },
    { src: "assets/photos/palace.jpg", alt: { en: "Harkishan and Khyati at the palace", gu: "હરકિશન અને ખ્યાતિ મહેલ પાસે" } },
    { src: "assets/photos/sketch.jpg", alt: { en: "Illustration of Harkishan and Khyati by the lake", gu: "હરકિશન અને ખ્યાતિનું ચિત્ર" } },
    { src: "assets/photos/beach.jpg", alt: { en: "Harkishan and Khyati at the beach", gu: "હરકિશન અને ખ્યાતિ દરિયા કિનારે" } },
    { src: "assets/photos/window-sit.jpg", pos: "50% 80%", alt: { en: "Harkishan and Khyati seated by the palace window" } },
  ],

  // Dress code: text plus named colour swatches
  dressCode: null,
  // dressCode: {
  //   text: { en: "Traditional and festive.", gu: "પરંપરાગત અને ઉત્સવી." },
  //   swatches: [{ name: { en: "Ruby", gu: "રૂબી" }, color: "#8f1426" }],
  // },

  // A short wish / note, shown on its own paper card
  wishes: null,
  // wishes: { en: "Your blessings are gift enough.", gu: "આપના આશીર્વાદ જ અમારી ભેટ છે." },

  // FAQ: [{ q: { en: "...", gu: "..." }, a: { en: "...", gu: "..." } }]
  faq: [],

  /* ---------- optional media ---------- */
  media: {
    heroImage: "assets/photos/window-hd.jpg", // shown in the gate card
    heroBackdrop: "assets/photos/beach.jpg", // full-screen photo behind the names // e.g. "assets/photos/hero.jpg" – shown softly behind the names
    openingVideo: "", // e.g. "assets/opening.mp4" – plays inside the cover, then reveals the invitation
    openingPoster: "", // image shown if the video cannot play
    music: "", // e.g. "assets/music.mp3" – starts only after the guest taps "Open invitation"
  },

  /* ---------- guest replies (not enabled: this is a pure invitation) ---------- */
  replies: { enabled: false },

  /* ---------- interface text ---------- */
  ui: {
    en: {
      pageTitle: "{names} are getting married",
      pageDescription: "You are invited to the wedding celebrations of {names}, {date}.",
      coverKicker: "Together with their families",
      coverInvite: "You are invited",
      coverTap: "Tap the button to open your invitation",
      invocation: "॥ Shree Ganeshaya Namah ॥",
      dockStory: "Story", dockEvents: "Events", dockVenue: "Venue", dockGallery: "Moments",
      heroInvite: "invite you to celebrate their wedding",
      openInvitation: "Open invitation",
      skip: "Skip",
      language: "ગુજરાતી",
      languageLabel: "Switch language to Gujarati",
      scroll: "Scroll",
      saveTheDate: "Save the date",
      onwards: "{time} onwards",
      days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds",
      countdownLabel: "Time remaining until the celebrations begin",
      todayIsTheDay: "Today is the day!",
      underway: "The celebrations are underway",
      past: "Thank you for celebrating with us",
      addToCalendar: "Add to calendar",
      scheduleTitle: "The celebrations",
      scheduleKicker: "Two days of joy",
      venueKicker: "Location",
      venueTitle: "Where we celebrate",
      openMap: "Open map",
      dressTitle: "Dress code",
      wishesTitle: "A little note",
      faqTitle: "Good to know",
      galleryTitle: "Moments so far",
      music: { on: "Mute music", off: "Play music", labelOn: "Music is playing", labelOff: "Music is muted" },
      notice: "calendar of",
    },
    gu: {
      pageTitle: "{names} ના લગ્ન છે",
      pageDescription: "{names} ના લગ્ન પ્રસંગે આપનું હાર્દિક નિમંત્રણ છે, {date}.",
      coverKicker: "બંને પરિવારો સાથે મળીને",
      coverInvite: "આપ આમંત્રિત છો",
      coverTap: "આમંત્રણ ખોલવા બટન દબાવો",
      invocation: "॥ શ્રી ગણેશાય નમઃ ॥",
      dockStory: "વાર્તા", dockEvents: "કાર્યક્રમ", dockVenue: "સ્થળ", dockGallery: "યાદો",
      heroInvite: "આપને તેમના લગ્નના ઉત્સવમાં પધારવા આમંત્રણ આપે છે",
      openInvitation: "નિમંત્રણ ખોલો",
      skip: "આગળ વધો",
      language: "English",
      languageLabel: "ભાષા બદલીને અંગ્રેજી કરો",
      scroll: "નીચે જુઓ",
      saveTheDate: "તારીખ યાદ રાખજો",
      onwards: "{time} થી શરૂ",
      days: "દિવસ", hours: "કલાક", minutes: "મિનિટ", seconds: "સેકન્ડ",
      countdownLabel: "ઉજવણી શરૂ થવામાં બાકી સમય",
      todayIsTheDay: "આજે જ એ શુભ દિવસ છે!",
      underway: "ઉજવણી ચાલી રહી છે",
      past: "અમારી સાથે ઉજવણી કરવા બદલ આભાર",
      addToCalendar: "કેલેન્ડરમાં ઉમેરો",
      scheduleTitle: "શુભ પ્રસંગો",
      scheduleKicker: "આનંદના બે દિવસ",
      venueKicker: "સ્થળ",
      venueTitle: "અમે જ્યાં ઉજવણી કરીશું",
      openMap: "નકશો ખોલો",
      dressTitle: "પહેરવેશ",
      wishesTitle: "નાનકડો સંદેશ",
      faqTitle: "જાણવા જેવું",
      galleryTitle: "અત્યાર સુધીની યાદો",
      music: { on: "સંગીત બંધ કરો", off: "સંગીત ચાલુ કરો", labelOn: "સંગીત ચાલુ છે", labelOff: "સંગીત બંધ છે" },
      notice: "",
    },
  },
};
