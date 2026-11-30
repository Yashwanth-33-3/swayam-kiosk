(function (global) {
  'use strict';

  const ORIGIN_STATION = {
    name: 'Secunderabad Jn',
    shortName: 'Secunderabad',
    code: 'SC'
  };

  const STATIONS = [
    {
      name: 'Vijayawada',
      code: 'BZA',
      fare: 90,
      aliases: ['vijayawada', 'bezawada', 'vijaywada', 'bza'],
      trains: [
        { name: 'Satavahana Exp', number: '12714', time: '2:30 PM', platform: '4' },
        { name: 'Konark Exp', number: '11019', time: '4:15 PM', platform: '1' },
        { name: 'Gautami Exp', number: '12738', time: '9:10 PM', platform: '6' }
      ]
    },
    {
      name: 'Warangal',
      code: 'WL',
      fare: 55,
      aliases: ['warangal', 'varangal', 'hanamkonda', 'wl'],
      trains: [
        { name: 'Bhagyanagar Exp', number: '17234', time: '1:45 PM', platform: '3' },
        { name: 'Intercity Exp', number: '12706', time: '5:20 PM', platform: '2' }
      ]
    },
    {
      name: 'Tirupati',
      code: 'TPTY',
      fare: 165,
      aliases: ['tirupati', 'tirupathi', 'balaji', 'tpty'],
      trains: [
        { name: 'Narayanadri Exp', number: '12734', time: '6:25 PM', platform: '5' },
        { name: 'Padmavathi Exp', number: '12764', time: '8:00 PM', platform: '2' }
      ]
    },
    {
      name: 'Visakhapatnam',
      code: 'VSKP',
      fare: 185,
      aliases: ['visakhapatnam', 'vizag', 'vishakapatnam', 'vskp'],
      trains: [
        { name: 'Godavari Exp', number: '12728', time: '5:15 PM', platform: '1' },
        { name: 'Duronto Express', number: '22204', time: '8:15 PM', platform: '10' }
      ]
    },
    {
      name: 'Hyderabad Deccan',
      code: 'HYB',
      fare: 10,
      aliases: ['hyderabad', 'nampally', 'hyb'],
      trains: [
        { name: 'MMTS Local', number: '47109', time: '1:20 PM', platform: '8' },
        { name: 'MMTS Local', number: '47115', time: '2:05 PM', platform: '8' }
      ]
    },
    {
      name: 'Kazipet',
      code: 'KZJ',
      fare: 50,
      aliases: ['kazipet', 'khazipet', 'kzj'],
      trains: [
        { name: 'Dakshin Exp', number: '12721', time: '3:10 PM', platform: '2' },
        { name: 'Telangana Exp', number: '12723', time: '6:50 PM', platform: '1' }
      ]
    },
    {
      name: 'Khammam',
      code: 'KMT',
      fare: 75,
      aliases: ['khammam', 'kammam', 'kmt'],
      trains: [
        { name: 'Golconda Exp', number: '17202', time: '1:55 PM', platform: '4' },
        { name: 'Charminar Exp', number: '12760', time: '6:10 PM', platform: '3' }
      ]
    },
    {
      name: 'Nizamabad',
      code: 'NZB',
      fare: 65,
      aliases: ['nizamabad', 'nijamabad', 'nzb'],
      trains: [
        { name: 'Rayalaseema Exp', number: '12794', time: '2:40 PM', platform: '7' },
        { name: 'Ajanta Exp', number: '17064', time: '7:30 PM', platform: '5' }
      ]
    },
    {
      name: 'Guntur',
      code: 'GNT',
      fare: 85,
      aliases: ['guntur', 'gunturu', 'gnt'],
      trains: [
        { name: 'Palnadu Exp', number: '12748', time: '2:15 PM', platform: '6' },
        { name: 'Falaknuma Exp', number: '12704', time: '4:00 PM', platform: '1' }
      ]
    },
    {
      name: 'Rajahmundry',
      code: 'RJY',
      fare: 135,
      aliases: ['rajahmundry', 'rajamahendravaram', 'rjy'],
      trains: [
        { name: 'Cocanada Exp', number: '12776', time: '7:45 PM', platform: '3' },
        { name: 'East Coast Exp', number: '18046', time: '9:30 PM', platform: '2' }
      ]
    },
    {
      name: 'Kurnool City',
      code: 'KRNT',
      fare: 80,
      aliases: ['kurnool', 'karnool', 'krnt'],
      trains: [
        { name: 'Tungabhadra Exp', number: '17023', time: '3:30 PM', platform: '9' },
        { name: 'Venkatadri Exp', number: '12797', time: '8:05 PM', platform: '4' }
      ]
    },
    {
      name: 'Mumbai CSMT',
      code: 'CSMT',
      fare: 215,
      aliases: ['mumbai', 'bombay', 'csmt', 'dadar'],
      trains: [
        { name: 'Devagiri Exp', number: '17058', time: '1:35 PM', platform: '2' },
        { name: 'Hussainsagar Exp', number: '12702', time: '9:25 PM', platform: '1' }
      ]
    },
    {
      name: 'Pune',
      code: 'PUNE',
      fare: 175,
      aliases: ['pune', 'poona', 'pune junction'],
      trains: [
        { name: 'Shatabdi Exp', number: '12026', time: '2:45 PM', platform: '1' },
        { name: 'Rajkot Exp', number: '17018', time: '7:15 PM', platform: '5' }
      ]
    },
    {
      name: 'Bengaluru',
      code: 'SBC',
      fare: 195,
      aliases: ['bengaluru', 'bangalore', 'sbc', 'majestic'],
      trains: [
        { name: 'Kacheguda Exp', number: '12785', time: '7:00 PM', platform: '3' },
        { name: 'Rajdhani Exp', number: '22692', time: '8:50 PM', platform: '1' }
      ]
    },
    {
      name: 'New Delhi',
      code: 'NDLS',
      fare: 365,
      aliases: ['delhi', 'new delhi', 'dilli', 'ndls'],
      trains: [
        { name: 'AP Express', number: '20805', time: '3:00 PM', platform: '1' },
        { name: 'Telangana Exp', number: '12723', time: '6:50 PM', platform: '1' }
      ]
    }
  ];

  // Top 3 popular destinations used by 2-strike guided fallback
  const TOP_DESTINATIONS = ['BZA', 'WL', 'TPTY'];

  const LANG_META = {
    auto: { code: 'auto', label: 'AUTO', bcp47: 'en-IN' },
    en: { code: 'en', label: 'ENGLISH', bcp47: 'en-IN' },
    te: { code: 'te', label: 'TELUGU • తెలుగు', bcp47: 'te-IN' },
    hi: { code: 'hi', label: 'HINDI • हिन्दी', bcp47: 'hi-IN' },
    ta: { code: 'ta', label: 'TAMIL • தமிழ்', bcp47: 'ta-IN' }
  };

  function numberWord(lang, n) {
    const words = {
      en: { 1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine' },
      te: { 1: 'ఒకటి', 2: 'రెండు', 3: 'మూడు', 4: 'నాలుగు', 5: 'ఐదు', 6: 'ఆరు', 7: 'ఏడు', 8: 'ఎనిమిది', 9: 'తొమ్మిది' },
      hi: { 1: 'एक', 2: 'दो', 3: 'तीन', 4: 'चार', 5: 'पाँच', 6: 'छह', 7: 'सात', 8: 'आठ', 9: 'नौ' },
      ta: { 1: 'ஒன்று', 2: 'இரண்டு', 3: 'மூன்று', 4: 'நான்கு', 5: 'ஐந்து', 6: 'ஆறு', 7: 'ஏழு', 8: 'எட்டு', 9: 'ஒன்பது' }
    };
    const roman = {
      te: { 1: 'okati', 2: 'rendu', 3: 'moodu', 4: 'nalugu', 5: 'aidu' },
      hi: { 1: 'ek', 2: 'do', 3: 'teen', 4: 'chaar', 5: 'paanch' },
      ta: { 1: 'onnu', 2: 'rendu', 3: 'moondru', 4: 'naalu', 5: 'anju' }
    };
    return {
      native: (words[lang] && words[lang][n]) || String(n),
      roman: (roman[lang] && roman[lang][n]) || String(n),
      en: words.en[n] || String(n)
    };
  }

  const PROMPTS = {
    trilingualGreeting() {
      const text = 'Namaskaram! Mee bhasha emiti? Namaste! Aapki bhasha kya hai? Hello! What is your language?';
      return {
        primary: text,
        subtitle: 'Say Telugu, Hindi, Tamil, or English — or directly speak your destination.',
        ttsNative: text,
        ttsRoman: text,
        bcp47: 'en-IN'
      };
    },

    askDestinationAndCount(lang) {
      const enSub = 'Where do you want to go, and how many tickets?';
      switch (lang) {
        case 'te':
          return {
            primary: 'మీరు ఎక్కడికి వెళ్ళాలి? ఎన్ని టికెట్లు కావాలి?',
            subtitle: enSub,
            ttsNative: 'మీరు ఎక్కడికి వెళ్ళాలి? ఎన్ని టికెట్లు కావాలి?',
            ttsRoman: 'Meeru ekkadiki vellali? Enni ticketlu kavali?',
            bcp47: 'te-IN'
          };
        case 'hi':
          return {
            primary: 'आपको कहाँ जाना है, और कितने टिकट चाहिए?',
            subtitle: enSub,
            ttsNative: 'आपको कहाँ जाना है, और कितने टिकट चाहिए?',
            ttsRoman: 'Aapko kahaan jaana hai, aur kitne ticket chahiye?',
            bcp47: 'hi-IN'
          };
        case 'ta':
          return {
            primary: 'நீங்கள் எங்கே செல்ல வேண்டும், எத்தனை டிக்கெட் வேண்டும்?',
            subtitle: enSub,
            ttsNative: 'நீங்கள் எங்கே செல்ல வேண்டும், எத்தனை டிக்கெட் வேண்டும்?',
            ttsRoman: 'Neengal engae sella vendum, ethanai ticket vendum?',
            bcp47: 'ta-IN'
          };
        default:
          return {
            primary: enSub,
            subtitle: 'For example: "Two tickets to Vijayawada on the next train"',
            ttsNative: enSub,
            ttsRoman: enSub,
            bcp47: 'en-IN'
          };
      }
    },

    askTicketCount(lang, stationName) {
      const enSub = `How many tickets to ${stationName}?`;
      switch (lang) {
        case 'te':
          return {
            primary: `${stationName} కు ఎన్ని టికెట్లు కావాలి?`,
            subtitle: enSub,
            ttsNative: `${stationName} కు ఎన్ని టికెట్లు కావాలి?`,
            ttsRoman: `${stationName} ku enni ticketlu kavali?`,
            bcp47: 'te-IN'
          };
        case 'hi':
          return {
            primary: `${stationName} के लिए कितने टिकट चाहिए?`,
            subtitle: enSub,
            ttsNative: `${stationName} के लिए कितने टिकट चाहिए?`,
            ttsRoman: `${stationName} ke liye kitne ticket chahiye?`,
            bcp47: 'hi-IN'
          };
        case 'ta':
          return {
            primary: `${stationName} செல்ல எத்தனை டிக்கெட் வேண்டும்?`,
            subtitle: enSub,
            ttsNative: `${stationName} செல்ல எத்தனை டிக்கெட் வேண்டும்?`,
            ttsRoman: `${stationName} sella ethanai ticket vendum?`,
            bcp47: 'ta-IN'
          };
        default:
          return {
            primary: enSub,
            subtitle: 'Say a number like One, Two, Three, or press YES for 1 ticket.',
            ttsNative: enSub,
            ttsRoman: enSub,
            bcp47: 'en-IN'
          };
      }
    },

    askTrainSelection(lang, station) {
      const listEn = station.trains
        .map((t) => `${t.name} at ${t.time}`)
        .join(', or ');
      const enSub = `Upcoming trains to ${station.name}: ${listEn}. Which train do you want?`;

      switch (lang) {
        case 'te':
          return {
            primary: `${station.name} కు తదుపరి రైళ్లు: ${listEn}. మీకు ఏ రైలు కావాలి?`,
            subtitle: enSub,
            ttsNative: `${station.name} కు తదుపరి రైళ్లు: ${listEn}. మీకు ఏ రైలు కావాలి?`,
            ttsRoman: `${station.name} ku vachhe trains: ${listEn}. Meeku ye train kavali?`,
            bcp47: 'te-IN'
          };
        case 'hi':
          return {
            primary: `${station.name} के लिए अगली ट्रेनें: ${listEn}। आपको कौन सी ट्रेन चाहिए?`,
            subtitle: enSub,
            ttsNative: `${station.name} के लिए अगली ट्रेनें: ${listEn}। आपको कौन सी ट्रेन चाहिए?`,
            ttsRoman: `${station.name} ke liye agli trains: ${listEn}. Aapko kaun si train chahiye?`,
            bcp47: 'hi-IN'
          };
        case 'ta':
          return {
            primary: `${station.name} செல்லும் அடுத்த ரயில்கள்: ${listEn}. எந்த ரயில் வேண்டும்?`,
            subtitle: enSub,
            ttsNative: `${station.name} செல்லும் அடுத்த ரயில்கள்: ${listEn}. எந்த ரயில் வேண்டும்?`,
            ttsRoman: `${station.name} sellum adutha trains: ${listEn}. Endha train vendum?`,
            bcp47: 'ta-IN'
          };
        default:
          return {
            primary: enSub,
            subtitle: 'Say the train name, time, or say "First" / "Next train".',
            ttsNative: enSub,
            ttsRoman: enSub,
            bcp47: 'en-IN'
          };
      }
    },

    confirmSummary(lang, station, train, count, totalFare) {
      const nw = numberWord(lang, count);
      const tWord = count === 1 ? 'ticket' : 'tickets';
      const enSub = `${nw.en} general ${tWord} from Secunderabad to ${station.name} on ${train.name} at ${train.time} from Platform ${train.platform}. Total fare is ${totalFare} rupees. Say Yes or press the green Yes button to confirm, or No to change.`;

      switch (lang) {
        case 'te':
          return {
            primary: `సికింద్రాబాద్ నుండి ${station.name} కు ${nw.native} జనరల్ టికెట్లు, ${train.name} (${train.time}), ప్లాట్‌ఫారమ్ ${train.platform}. మొత్తం ధర ₹${totalFare}. ఖాయం చేయడానికి అవును అనండి లేదా ఆకుపచ్చ YES బటన్ నొక్కండి.`,
            subtitle: enSub,
            ttsNative: `సికింద్రాబాద్ నుండి ${station.name} కు ${nw.native} జనరల్ టికెట్లు, ${train.name} ${train.time}, ప్లాట్‌ఫారమ్ ${train.platform}. మొత్తం ధర ${totalFare} రూపాయలు. ఖాయం చేయడానికి అవును అనండి లేదా ఆకుపచ్చ YES బటన్ నొక్కండి.`,
            ttsRoman: `Secunderabad nundi ${station.name} ku ${nw.roman} general ${tWord}, ${train.name} at ${train.time}, Platform ${train.platform}. Total fare ${totalFare} rupees. Confirm cheyadaniki Avunu anandi leda green Yes button nokkandi.`,
            bcp47: 'te-IN'
          };
        case 'hi':
          return {
            primary: `सिकंदराबाद से ${station.name} के लिए ${nw.native} जनरल टिकट, ${train.name} (${train.time}), प्लेटफॉर्म ${train.platform}। कुल किराया ₹${totalFare}। पुष्टि करने के लिए हाँ बोलें या हरा YES बटन दबाएँ।`,
            subtitle: enSub,
            ttsNative: `सिकंदराबाद से ${station.name} के लिए ${nw.native} जनरल टिकट, ${train.name} ${train.time}, प्लेटफॉर्म ${train.platform}। कुल किराया ${totalFare} रुपये। पुष्टि करने के लिए हाँ बोलें या हरा YES बटन दबाएँ।`,
            ttsRoman: `Secunderabad se ${station.name} ke liye ${nw.roman} general ${tWord}, ${train.name} at ${train.time}, Platform ${train.platform}. Total kiraya ${totalFare} rupaye. Confirm karne ke liye Haan bolein ya green Yes button dabayein.`,
            bcp47: 'hi-IN'
          };
        case 'ta':
          return {
            primary: `செகந்திராபாத்தில் இருந்து ${station.name} க்கு ${nw.native} பொது டிக்கெட், ${train.name} (${train.time}), நடைமேடை ${train.platform}. மொத்த கட்டணம் ₹${totalFare}. உறுதி செய்ய ஆமாம் சொல்லுங்கள் அல்லது பச்சை YES பொத்தானை அழுத்தவும்.`,
            subtitle: enSub,
            ttsNative: `செகந்திராபாத்தில் இருந்து ${station.name} க்கு ${nw.native} பொது டிக்கெட், ${train.name} ${train.time}, நடைமேடை ${train.platform}. மொத்த கட்டணம் ${totalFare} ரூபாய். உறுதி செய்ய ஆமாம் சொல்லுங்கள் அல்லது பச்சை YES பொத்தானை அழுத்தவும்.`,
            ttsRoman: `Secunderabad irundhu ${station.name} ku ${nw.roman} general ${tWord}, ${train.name} at ${train.time}, Platform ${train.platform}. Total fare ${totalFare} rupees. Confirm panna Aamam sollungal alladhu green Yes button azhuthavum.`,
            bcp47: 'ta-IN'
          };
        default:
          return {
            primary: enSub,
            subtitle: 'Press green [YES] to pay or red [NO] to change details.',
            ttsNative: enSub,
            ttsRoman: enSub,
            bcp47: 'en-IN'
          };
      }
    },

    askPayment(lang, totalFare) {
      const enSub = `Please pay ${totalFare} rupees. Scan the UPI QR code on screen or insert cash.`;
      switch (lang) {
        case 'te':
          return {
            primary: `దయచేసి ₹${totalFare} చెల్లించండి. స్క్రీన్‌పై ఉన్న UPI QR కోడ్ స్కాన్ చేయండి లేదా నగదు వేయండి.`,
            subtitle: enSub,
            ttsNative: `దయచేసి ${totalFare} రూపాయలు చెల్లించండి. స్క్రీన్‌పై ఉన్న యూపీఐ క్యూఆర్ కోడ్ స్కాన్ చేయండి లేదా నగదు వేయండి.`,
            ttsRoman: `Dayachesi ${totalFare} rupees chellinchandi. Screen pai unna UPI QR code scan cheyandi leda cash veyandi.`,
            bcp47: 'te-IN'
          };
        case 'hi':
          return {
            primary: `कृपया ₹${totalFare} का भुगतान करें। स्क्रीन पर UPI QR कोड स्कैन करें या नकद डालें।`,
            subtitle: enSub,
            ttsNative: `कृपया ${totalFare} रुपये का भुगतान करें। स्क्रीन पर यूपीआई क्यूआर कोड स्कैन करें या नकद डालें।`,
            ttsRoman: `Kripya ${totalFare} rupaye pay karein. Screen par UPI QR code scan karein ya cash daalein.`,
            bcp47: 'hi-IN'
          };
        case 'ta':
          return {
            primary: `தயவுசெய்து ₹${totalFare} செலுத்தவும். திரையில் உள்ள UPI QR குறியீட்டை ஸ்கேன் செய்யவும் அல்லது பணம் செலுத்தவும்.`,
            subtitle: enSub,
            ttsNative: `தயவுசெய்து ${totalFare} ரூபாய் செலுத்தவும். திரையில் உள்ள யூபிஐ க்யூஆர் கோடை ஸ்கேன் செய்யவும் அல்லது பணம் செலுத்தவும்.`,
            ttsRoman: `Dayavuseidhu ${totalFare} rupees seluthavum. Screen il ulla UPI QR code scan seiyavum alladhu cash podavum.`,
            bcp47: 'ta-IN'
          };
        default:
          return {
            primary: enSub,
            subtitle: 'Use "Pay via UPI" or "Insert Cash" on the payment panel.',
            ttsNative: enSub,
            ttsRoman: enSub,
            bcp47: 'en-IN'
          };
      }
    },

    ticketIssued(lang, change) {
      const enSub = `Payment received. Please collect your ticket and ${change} rupees change. Have a safe journey!`;
      switch (lang) {
        case 'te':
          return {
            primary: `చెల్లింపు పూర్తయింది. దయచేసి మీ టికెట్ మరియు ₹${change} చిల్లర తీసుకోండి. శుభ ప్రయాణం!`,
            subtitle: enSub,
            ttsNative: `చెల్లింపు పూర్తయింది. దయచేసి మీ టికెట్ మరియు ${change} రూపాయల చిల్లర తీసుకోండి. శుభ ప్రయాణం!`,
            ttsRoman: `Payment received. Dayachesi mee ticket mariyu ${change} rupees change teesukondi. Subha prayanam!`,
            bcp47: 'te-IN'
          };
        case 'hi':
          return {
            primary: `भुगतान प्राप्त हुआ। कृपया अपना टिकट और ₹${change} खुले पैसे लें। आपकी यात्रा मंगलमय हो!`,
            subtitle: enSub,
            ttsNative: `भुगतान प्राप्त हुआ। कृपया अपना टिकट और ${change} रुपये खुले पैसे लें। आपकी यात्रा मंगलमय हो!`,
            ttsRoman: `Payment received. Kripya apna ticket aur ${change} rupaye change lein. Aapki yatra mangalmay ho!`,
            bcp47: 'hi-IN'
          };
        case 'ta':
          return {
            primary: `பணம் பெறப்பட்டது. தயவுசெய்து உங்கள் டிக்கெட் மற்றும் ₹${change} மீதி பணத்தை எடுத்துக்கொள்ளுங்கள். இனிய பயணம்!`,
            subtitle: enSub,
            ttsNative: `பணம் பெறப்பட்டது. தயவுசெய்து உங்கள் டிக்கெட் மற்றும் ${change} ரூபாய் மீதி பணத்தை எடுத்துக்கொள்ளுங்கள். இனிய பயணம்!`,
            ttsRoman: `Payment received. Ungal ticket matrum ${change} rupees change eduthukollungal. Iniya payanam!`,
            bcp47: 'ta-IN'
          };
        default:
          return {
            primary: enSub,
            subtitle: 'Your Indian Railways UTS unreserved ticket is printed below.',
            ttsNative: enSub,
            ttsRoman: enSub,
            bcp47: 'en-IN'
          };
      }
    },

    noisePrompt(lang) {
      const enSub = 'There is too much noise. Please speak closer to the mic and say only your destination station.';
      switch (lang) {
        case 'te':
          return {
            primary: 'చాలా శబ్దం ఉంది. దయచేసి మైక్ దగ్గరగా వచ్చి మీ గమ్యస్థానం పేరు మాత్రమే చెప్పండి.',
            subtitle: enSub,
            ttsNative: 'చాలా శబ్దం ఉంది. దయచేసి మైక్ దగ్గరగా వచ్చి మీ గమ్యస్థానం పేరు మాత్రమే చెప్పండి.',
            ttsRoman: enSub,
            bcp47: 'te-IN'
          };
        case 'hi':
          return {
            primary: 'बहुत शोर है। कृपया माइक के पास आकर केवल अपने गंतव्य स्टेशन का नाम बोलें।',
            subtitle: enSub,
            ttsNative: 'बहुत शोर है। कृपया माइक के पास आकर केवल अपने गंतव्य स्टेशन का नाम बोलें।',
            ttsRoman: enSub,
            bcp47: 'hi-IN'
          };
        case 'ta':
          return {
            primary: 'அதிக சத்தம் உள்ளது. மைக் அருகில் வந்து நீங்கள் செல்லும் நிலையத்தின் பெயரை மட்டும் சொல்லவும்.',
            subtitle: enSub,
            ttsNative: 'அதிக சத்தம் உள்ளது. மைக் அருகில் வந்து நீங்கள் செல்லும் நிலையத்தின் பெயரை மட்டும் சொல்லவும்.',
            ttsRoman: enSub,
            bcp47: 'ta-IN'
          };
        default:
          return {
            primary: enSub,
            subtitle: 'Low confidence detected — turn off Station Noise simulation or speak clearly.',
            ttsNative: enSub,
            ttsRoman: enSub,
            bcp47: 'en-IN'
          };
      }
    },

    repairPrompt(lang) {
      const enSub = 'Okay, what should I change—the station, the train, or the number of tickets?';
      switch (lang) {
        case 'te':
          return {
            primary: 'సరే, నేను ఏది మార్చాలి—స్టేషన్, రైలు లేదా టికెట్ల సంఖ్య?',
            subtitle: enSub,
            ttsNative: 'సరే, నేను ఏది మార్చాలి—స్టేషన్, రైలు లేదా టికెట్ల సంఖ్య?',
            ttsRoman: 'Sare, nenu edi marchali — station, train, leda ticketla sankhya?',
            bcp47: 'te-IN'
          };
        case 'hi':
          return {
            primary: 'ठीक है, मुझे क्या बदलना चाहिए—स्टेशन, ट्रेन, या टिकटों की संख्या?',
            subtitle: enSub,
            ttsNative: 'ठीक है, मुझे क्या बदलना चाहिए—स्टेशन, ट्रेन, या टिकटों की संख्या?',
            ttsRoman: 'Theek hai, kya badalna hai — station, train, ya tickets ki sankhya?',
            bcp47: 'hi-IN'
          };
        case 'ta':
          return {
            primary: 'சரி, எதை மாற்ற வேண்டும்—ரயில் நிலையம், ரயில், அல்லது டிக்கெட் எண்ணிக்கையா?',
            subtitle: enSub,
            ttsNative: 'சரி, எதை மாற்ற வேண்டும்—ரயில் நிலையம், ரயில், அல்லது டிக்கெட் எண்ணிக்கையா?',
            ttsRoman: 'Sari, edhai maattra vendum — station, train, alladhu ticket count?',
            bcp47: 'ta-IN'
          };
        default:
          return {
            primary: enSub,
            subtitle: 'Say "Station", "Train", or "Tickets" — or directly say the new value.',
            ttsNative: enSub,
            ttsRoman: enSub,
            bcp47: 'en-IN'
          };
      }
    },

    guidedOption(lang, station, index, total) {
      const enSub = `Popular destination ${index + 1} of ${total}: ${station.name}, fare ${station.fare} rupees. Press the green YES button to select ${station.name}, or NO for the next option.`;
      switch (lang) {
        case 'te':
          return {
            primary: `ముఖ్య స్టేషన్ ${index + 1}/${total}: ${station.name} (ధర ₹${station.fare}). ఎంచుకోవడానికి ఆకుపచ్చ YES నొక్కండి, లేదా తదుపరి దాని కోసం NO నొక్కండి.`,
            subtitle: enSub,
            ttsNative: `ముఖ్య స్టేషన్ ${index + 1}: ${station.name}, ధర ${station.fare} రూపాయలు. ఎంచుకోవడానికి ఆకుపచ్చ YES నొక్కండి, లేదా NO నొక్కండి.`,
            ttsRoman: `Popular destination ${index + 1}: ${station.name}, fare ${station.fare} rupees. Select cheyadaniki green YES nokkandi, leda next option kosam NO nokkandi.`,
            bcp47: 'te-IN'
          };
        case 'hi':
          return {
            primary: `प्रमुख स्टेशन ${index + 1}/${total}: ${station.name} (किराया ₹${station.fare})। चुनने के लिए हरा YES दबाएँ, या अगले विकल्प के लिए NO दबाएँ।`,
            subtitle: enSub,
            ttsNative: `प्रमुख स्टेशन ${index + 1}: ${station.name}, किराया ${station.fare} रुपये। चुनने के लिए हरा YES दबाएँ, या अगले विकल्प के लिए NO दबाएँ।`,
            ttsRoman: `Popular station ${index + 1}: ${station.name}, kiraya ${station.fare} rupaye. Chunne ke liye green YES dabayein, ya agle ke liye NO dabayein.`,
            bcp47: 'hi-IN'
          };
        case 'ta':
          return {
            primary: `பிரபல நிலையம் ${index + 1}/${total}: ${station.name} (கட்டணம் ₹${station.fare}). தேர்ந்தெடுக்க பச்சை YES அழுத்தவும், அடுத்ததற்கு NO அழுத்தவும்.`,
            subtitle: enSub,
            ttsNative: `பிரபல நிலையம் ${index + 1}: ${station.name}, கட்டணம் ${station.fare} ரூபாய். தேர்ந்தெடுக்க பச்சை YES அழுத்தவும், அடுத்ததற்கு NO அழுத்தவும்.`,
            ttsRoman: `Popular station ${index + 1}: ${station.name}, fare ${station.fare} rupees. Select panna green YES azhuthavum, next option ku NO azhuthavum.`,
            bcp47: 'ta-IN'
          };
        default:
          return {
            primary: enSub,
            subtitle: `Guided slow voice mode (0.8x) — [YES] Select ${station.name} | [NO] Next`,
            ttsNative: enSub,
            ttsRoman: enSub,
            bcp47: 'en-IN'
          };
      }
    },

    fallbackExited() {
      const msg = 'None of the popular stations matched your destination. Please speak your destination station name clearly, or press Terminate Session to start over.';
      return {
        primary: msg,
        subtitle: 'Returning to Step 2 (Select Destination) — speak your station name clearly.',
        ttsNative: msg,
        ttsRoman: msg,
        bcp47: 'en-IN'
      };
    },

    confirmTerminate() {
      const msg = 'Are you sure you want to terminate this session and cancel your booking? Say Yes or press the green Yes button to terminate, or No to continue.';
      return {
        primary: msg,
        subtitle: 'Confirm termination: [YES] Cancel & Reset • [NO] Continue Booking',
        ttsNative: msg,
        ttsRoman: msg,
        bcp47: 'en-IN'
      };
    },

    sessionTerminated() {
      const msg = 'Session terminated. Your booking has been cancelled. Returning to the start screen.';
      return {
        primary: msg,
        subtitle: 'Clearing session data and resetting kiosk to IDLE.',
        ttsNative: msg,
        ttsRoman: msg,
        bcp47: 'en-IN'
      };
    }
  };

  global.SWAYAM_DATA = {
    ORIGIN_STATION,
    STATIONS,
    TOP_DESTINATIONS,
    LANG_META,
    PROMPTS
  };
})(window);
