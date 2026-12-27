'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { EXTRA_TRANSLATIONS } from './translations';

export type Lang = 'hi' | 'gu' | 'bho' | 'en';

export const LANG_OPTIONS: { code: Lang; label: string; short: string }[] = [
  { code: 'hi', label: 'हिन्दी (Hindi)', short: 'हिंदी' },
  { code: 'gu', label: 'ગુજરાતી (Gujarati)', short: 'ગુજરાતી' },
  { code: 'bho', label: 'भोजपुरी (Bhojpuri)', short: 'भोजपुरी' },
  { code: 'en', label: 'English', short: 'English' },
];

export interface LangCopy {
  nav: {
    home: string;
    understand: string;
    explore: string;
    services: string;
    support: string;
    login: string;
  };
  hero: {
    badgeLeft: string;
    badgeRight: string;
    line1: string;
    line2: string;
    sub: string;
    ctaWa: string;
    ctaVideo: string;
    cornerTag1: string;
    cornerTag2: string;
  };
  stages: {
    samjhoTitle: string;
    samjhoSub: string;
    samjhoDesc: string;
    samjhoCta: string;
    kharidoTitle: string;
    kharidoSub: string;
    kharidoDesc: string;
    kharidoCta: string;
    bharosaTitle: string;
    bharosaSub: string;
    bharosaDesc: string;
    bharosaCta: string;
    claimTitle: string;
    claimSub: string;
    claimDesc: string;
    claimCta: string;
  };
  impact: {
    title: string;
    sub: string;
    families: string;
    secureData: string;
    quickSupport: string;
    whyTitle: string;
    reasons: string[];
    getStarted: string;
    deserves1: string;
    deserves2: string;
    poweredBy: string;
    trusted: string;
    transparent: string;
    support247: string;
    demoNote: string;
  };
  shell: {
    home: string;
    signOut: string;
    logout: string;
    login: string;
    needHelp: string;
    callText: string;
    askAi: string;
    secure: string;
    trusted: string;
    demoMode: string;
    tagline: string;
  };
  ai: {
    title: string;
    subtitleLead: string;
    subtitleRest: string;
    incomeLabel: string;
    dependentsLabel: string;
    welcome: string;
    quickBubble: string;
    listen: string;
    promptsTitle: string;
    prompts: string[];
    placeholder: string;
    speakNow: string;
    coverLabel: string;
    escalated: string;
  };
  login: {
    goHome: string;
    taglinePre: string;
    taglineHighlight: string;
    hero1: string;
    hero2: string;
    heroSub: string;
    welcomeBack: string;
    createAccount: string;
    subLogin: string;
    subSignup: string;
    mobileLabel: string;
    mobilePlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    rememberMe: string;
    forgotPassword: string;
    loginBtn: string;
    signupBtn: string;
    signingIn: string;
    or: string;
    whatsappBtn: string;
    newUser: string;
    haveAccount: string;
    createLink: string;
    loginLink: string;
    demoPrefix: string;
    otpWord: string;
    secure: string;
    trusted: string;
    inclusive: string;
    footerTag: string;
  };
}

export const COPY: Record<Lang, LangCopy> = {
  hi: {
    nav: {
      home: 'होम',
      understand: 'बीमा समझें',
      explore: 'प्लान देखें',
      services: 'हमारी सेवाएँ',
      support: 'सहायता',
      login: 'लॉगिन / साइन अप',
    },
    hero: {
      badgeLeft: '2047 तक सभी के लिए बीमा',
      badgeRight: 'डिजिटल इंडिया का सुरक्षित कदम',
      line1: 'समझो, खरीदो, क्लेम करो —',
      line2: 'अपनी भाषा में, WhatsApp पर।',
      sub: 'जीवन बीमा अब सबके लिए आसान, सुरक्षित और भरोसेमंद – गाँव हो या शहर, हर परिवार के लिए।',
      ctaWa: 'WhatsApp पर शुरू करें',
      ctaVideo: 'वीडियो देखें',
      cornerTag1: 'हर परिवार',
      cornerTag2: 'सुरक्षित हो...',
    },
    stages: {
      samjhoTitle: 'समझो',
      samjhoSub: 'वॉइस AI साथी',
      samjhoDesc: 'बीमा को सरल भाषा में समझें – हिन्दी, गुजराती, भोजपुरी में आवाज़ के साथ।',
      samjhoCta: 'अभी समझें',
      kharidoTitle: 'खरीदो',
      kharidoSub: 'एजेंट फ्रॉड शील्ड',
      kharidoDesc: 'सत्यापित एजेंट का QR स्कैन करें और सुरक्षित तरीके से बीमा खरीदें।',
      kharidoCta: 'सुरक्षित खरीदें',
      bharosaTitle: 'भरोसा',
      bharosaSub: 'पॉलिसी हेल्थ स्कोर',
      bharosaDesc: 'अपनी पॉलिसी की हेल्थ जाँचें, रिमाइंडर पाएँ, कभी पॉलिसी लैप्स न हो।',
      bharosaCta: 'जाँच करें',
      claimTitle: 'क्लेम',
      claimSub: '1 फोटो में क्लेम',
      claimDesc: 'मृत्यु प्रमाणपत्र की फोटो अपलोड करें और क्लेम की स्थिति ट्रैक करें।',
      claimCta: 'क्लेम शुरू करें',
    },
    impact: {
      title: 'हमारा प्रभाव',
      sub: 'एक सुरक्षित भारत की ओर',
      families: 'परिवार',
      secureData: 'सुरक्षित डेटा',
      quickSupport: 'त्वरित सहायता',
      whyTitle: 'SurakshaSetu क्यों चुनें?',
      reasons: [
        'बहुभाषी वॉइस AI (हिन्दी, गुजराती, भोजपुरी)',
        'QR कोड से सत्यापित एजेंट',
        'किफ़ायती माइक्रो बीमा विकल्प',
        'पॉलिसी हेल्थ स्कोर और स्मार्ट रिमाइंडर',
        'AI-सहायक क्लेम प्रक्रिया',
      ],
      getStarted: 'मुफ़्त शुरू करें',
      deserves1: 'क्योंकि आपका परिवार',
      deserves2: 'सर्वश्रेष्ठ का हक़दार है',
      poweredBy: 'द्वारा संचालित',
      trusted: 'विश्वसनीय और सुरक्षित',
      transparent: 'पारदर्शी प्रक्रिया',
      support247: '24×7 सहायता',
      demoNote: 'डेमो मोड — केवल शैक्षिक उदाहरण',
    },
    shell: {
      home: 'होम',
      signOut: 'साइन आउट',
      logout: 'लॉगआउट',
      login: 'लॉगिन',
      needHelp: 'मदद चाहिए?',
      callText: 'कॉल 1800-267-9090',
      askAi: 'या AI सहायक से पूछें',
      secure: 'सुरक्षित',
      trusted: 'विश्वसनीय',
      demoMode: 'डेमो मोड',
      tagline: 'हर घर सुरक्षित, हर जीवन सुरक्षित',
    },
    ai: {
      title: 'समझो — वॉइस AI साथी',
      subtitleLead: 'शैक्षिक',
      subtitleRest: 'बीमा मार्गदर्शन। यह किसी मंज़ूरी या क्लेम की गारंटी नहीं देता।',
      incomeLabel: 'अनुमानित मासिक आय (INR) उदाहरण के लिए',
      dependentsLabel: 'आश्रित सदस्यों की संख्या',
      welcome: 'नमस्ते! मैं SurakshaSetu साथी हूँ। आप हिन्दी, गुजराती, भोजपुरी या अंग्रेज़ी में जीवन बीमा के बारे में पूछ सकते हैं।',
      quickBubble: 'मैं आपकी कैसे मदद कर सकती हूँ?',
      listen: 'सुनें',
      promptsTitle: 'आप इन सवालों से शुरू कर सकते हैं:',
      prompts: [
        'मुझे जीवन बीमा समझ नहीं आता।',
        'टर्म इंश्योरेंस क्या होता है?',
        'नॉमिनी कौन बन सकता है?',
        'ग्रेस पीरियड क्या होता है?',
        'क्लेम कैसे शुरू करते हैं?',
      ],
      placeholder: 'हिन्दी में अपना सवाल लिखें...',
      speakNow: 'अभी बोलें',
      coverLabel: 'अनुमानित कवर:',
      escalated: 'योग्य मानव सलाहकार को भेजा गया',
    },
    login: {
      goHome: 'होम पर जाएँ',
      taglinePre: 'एक प्लेटफ़ॉर्म। हर परिवार।',
      taglineHighlight: 'सुरक्षित।',
      hero1: 'अपने परिवार की',
      hero2: 'सुरक्षा, अब और भी आसान',
      heroSub: 'जीवन बीमा अब सबके लिए – सरल, सुरक्षित और अपनी भाषा में।',
      welcomeBack: 'वापसी पर स्वागत है!',
      createAccount: 'नया खाता बनाएँ',
      subLogin: 'अपने SurakshaSetu खाते में लॉगिन करें',
      subSignup: 'अपने मोबाइल नंबर से पंजीकरण करें',
      mobileLabel: 'मोबाइल नंबर',
      mobilePlaceholder: 'अपना मोबाइल नंबर दर्ज करें',
      passwordLabel: 'पासवर्ड / OTP',
      passwordPlaceholder: 'पासवर्ड या डेमो OTP (123456) दर्ज करें',
      rememberMe: 'मुझे याद रखें',
      forgotPassword: 'पासवर्ड भूल गए?',
      loginBtn: 'लॉगिन',
      signupBtn: 'OTP के साथ जारी रखें',
      signingIn: 'लॉगिन हो रहा है...',
      or: 'या',
      whatsappBtn: 'WhatsApp से लॉगिन करें',
      newUser: 'नए उपयोगकर्ता हैं?',
      haveAccount: 'पहले से खाता है?',
      createLink: 'खाता बनाएँ',
      loginLink: 'लॉगिन करें',
      demoPrefix: 'डेमो',
      otpWord: 'OTP',
      secure: 'सुरक्षित',
      trusted: 'विश्वसनीय',
      inclusive: 'समावेशी',
      footerTag: 'हर घर सुरक्षित, हर जीवन सुरक्षित',
    },
  },
  gu: {
    nav: {
      home: 'હોમ',
      understand: 'વીમો સમજો',
      explore: 'પ્લાન જુઓ',
      services: 'અમારી સેવાઓ',
      support: 'મદદ',
      login: 'લૉગિન / સાઇન અપ',
    },
    hero: {
      badgeLeft: '2047 સુધી બધા માટે વીમો',
      badgeRight: 'ડિજિટલ ઇન્ડિયાનું સુરક્ષિત કદમ',
      line1: 'સમજો, ખરીદો, ક્લેમ કરો —',
      line2: 'તમારી ભાષામાં, WhatsApp પર.',
      sub: 'જીવન વીમો હવે બધા માટે સરળ, સુરક્ષિત અને વિશ્વસનીય – ગામ હોય કે શહેર, દરેક પરિવાર માટે.',
      ctaWa: 'WhatsApp પર શરૂ કરો',
      ctaVideo: 'વીડિયો જુઓ',
      cornerTag1: 'દરેક પરિવાર',
      cornerTag2: 'સુરક્ષિત રહે...',
    },
    stages: {
      samjhoTitle: 'સમજો',
      samjhoSub: 'વૉઇસ AI સાથી',
      samjhoDesc: 'વીમાને સરળ ગુજરાતી, હિન્દી કે ભોજપુરીમાં અવાજ સાથે સમજો.',
      samjhoCta: 'હવે સમજો',
      kharidoTitle: 'ખરીદો',
      kharidoSub: 'એજન્ટ ફ્રૉડ શીલ્ડ',
      kharidoDesc: 'ચકાસાયેલ એજન્ટનો QR સ્કેન કરો અને સુરક્ષિત રીતે વીમો ખરીદો.',
      kharidoCta: 'સુરક્ષિત ખરીદો',
      bharosaTitle: 'ભરોસો',
      bharosaSub: 'પૉલિસી હેલ્થ સ્કોર',
      bharosaDesc: 'તમારી પૉલિસીની હેલ્થ તપાસો, રિમાઇન્ડર મેળવો, પૉલિસી બંધ ન થાય.',
      bharosaCta: 'તપાસો',
      claimTitle: 'ક્લેમ',
      claimSub: '1 ફોટોમાં ક્લેમ',
      claimDesc: 'મૃત્યુ પ્રમાણપત્રનો ફોટો અપલોડ કરો અને ક્લેમની સ્થિતિ ટ્રૅક કરો.',
      claimCta: 'ક્લેમ શરૂ કરો',
    },
    impact: {
      title: 'અમારો પ્રભાવ',
      sub: 'એક સુરક્ષિત ભારત તરફ',
      families: 'પરિવારો',
      secureData: 'સુરક્ષિત ડેટા',
      quickSupport: 'ઝડપી મદદ',
      whyTitle: 'SurakshaSetu શા માટે પસંદ કરવું?',
      reasons: [
        'બહુભાષી વૉઇસ AI (ગુજરાતી, હિન્દી, ભોજપુરી)',
        'QR કોડથી ચકાસાયેલ એજન્ટ',
        'પરવડે તેવા માઇક્રો વીમા વિકલ્પો',
        'પૉલિસી હેલ્થ સ્કોર અને સ્માર્ટ રિમાઇન્ડર',
        'AI-સહાયક ક્લેમ પ્રક્રિયા',
      ],
      getStarted: 'મફત શરૂ કરો',
      deserves1: 'કારણ કે તમારો પરિવાર',
      deserves2: 'શ્રેષ્ઠનો હકદાર છે',
      poweredBy: 'દ્વારા સંચાલિત',
      trusted: 'વિશ્વસનીય અને સુરક્ષિત',
      transparent: 'પારદર્શક પ્રક્રિયા',
      support247: '24×7 મદદ',
      demoNote: 'ડેમો મોડ — ફક્ત શૈક્ષણિક ઉદાહરણ',
    },
    shell: {
      home: 'હોમ',
      signOut: 'સાઇન આઉટ',
      logout: 'લૉગઆઉટ',
      login: 'લૉગિન',
      needHelp: 'મદદ જોઈએ છે?',
      callText: 'કૉલ 1800-267-9090',
      askAi: 'અથવા AI સહાયકને પૂછો',
      secure: 'સુરક્ષિત',
      trusted: 'વિશ્વસનીય',
      demoMode: 'ડેમો મોડ',
      tagline: 'દરેક ઘર સુરક્ષિત, દરેક જીવન સુરક્ષિત',
    },
    ai: {
      title: 'સમજો — વૉઇસ AI સાથી',
      subtitleLead: 'શૈક્ષણિક',
      subtitleRest: 'વીમા માર્ગદર્શન. કોઈ મંજૂરી કે ક્લેમની ગેરંટી આપતું નથી.',
      incomeLabel: 'અંદાજિત માસિક આવક (INR) ઉદાહરણ માટે',
      dependentsLabel: 'આશ્રિત સભ્યોની સંખ્યા',
      welcome: 'નમસ્તે! હું SurakshaSetu સાથી છું. તમે ગુજરાતી, હિન્દી, ભોજપુરી કે અંગ્રેજીમાં જીવન વીમા વિશે પૂછી શકો છો.',
      quickBubble: 'હું તમને કેવી રીતે મદદ કરી શકું?',
      listen: 'સાંભળો',
      promptsTitle: 'તમે આ પ્રશ્નોથી શરૂઆત કરી શકો છો:',
      prompts: [
        'મને જીવન વીમો સમજાતો નથી.',
        'ટર્મ ઇન્શ્યોરન્સ શું હોય છે?',
        'નોમિની કોણ બની શકે છે?',
        'ગ્રેસ પિરિયડ શું હોય છે?',
        'ક્લેમ કેવી રીતે શરૂ કરવો?',
      ],
      placeholder: 'ગુજરાતીમાં તમારો પ્રશ્ન લખો...',
      speakNow: 'હવે બોલો',
      coverLabel: 'અંદાજિત કવર:',
      escalated: 'માનવ સલાહકારને મોકલવામાં આવ્યું',
    },
    login: {
      goHome: 'હોમ પર જાઓ',
      taglinePre: 'એક પ્લેટફોર્મ. દરેક પરિવાર.',
      taglineHighlight: 'સુરક્ષિત.',
      hero1: 'તમારા પરિવારની',
      hero2: 'સુરક્ષા, હવે વધુ સરળ',
      heroSub: 'જીવન વીમો હવે બધા માટે – સરળ, સુરક્ષિત અને તમારી ભાષામાં.',
      welcomeBack: 'ફરી સ્વાગત છે!',
      createAccount: 'નવું ખાતું બનાવો',
      subLogin: 'તમારા SurakshaSetu ખાતામાં લૉગિન કરો',
      subSignup: 'તમારા મોબાઇલ નંબરથી નોંધણી કરો',
      mobileLabel: 'મોબાઇલ નંબર',
      mobilePlaceholder: 'તમારો મોબાઇલ નંબર દાખલ કરો',
      passwordLabel: 'પાસવર્ડ / OTP',
      passwordPlaceholder: 'પાસવર્ડ અથવા ડેમો OTP (123456) દાખલ કરો',
      rememberMe: 'મને યાદ રાખો',
      forgotPassword: 'પાસવર્ડ ભૂલી ગયા?',
      loginBtn: 'લૉગિન',
      signupBtn: 'OTP સાથે આગળ વધો',
      signingIn: 'લૉગિન થઈ રહ્યું છે...',
      or: 'અથવા',
      whatsappBtn: 'WhatsApp થી લૉગિન કરો',
      newUser: 'નવા વપરાશકર્તા છો?',
      haveAccount: 'પહેલેથી ખાતું છે?',
      createLink: 'ખાતું બનાવો',
      loginLink: 'લૉગિન કરો',
      demoPrefix: 'ડેમો',
      otpWord: 'OTP',
      secure: 'સુરક્ષિત',
      trusted: 'વિશ્વસનીય',
      inclusive: 'સમાવેશી',
      footerTag: 'દરેક ઘર સુરક્ષિત, દરેક જીવન સુરક્ષિત',
    },
  },
  bho: {
    nav: {
      home: 'होम',
      understand: 'बीमा समझीं',
      explore: 'प्लान देखीं',
      services: 'हमर सेवा',
      support: 'सहायता',
      login: 'लॉगिन / साइन अप',
    },
    hero: {
      badgeLeft: '2047 ले सबके खातिर बीमा',
      badgeRight: 'डिजिटल इंडिया के सुरक्षित कदम',
      line1: 'समझीं, खरीदीं, क्लेम करीं —',
      line2: 'अपन भाषा में, WhatsApp पर।',
      sub: 'जीवन बीमा अब सबके खातिर आसान, सुरक्षित आ भरोसेमंद – गाँव होखे भा शहर, हर परिवार खातिर।',
      ctaWa: 'WhatsApp पर शुरू करीं',
      ctaVideo: 'वीडियो देखीं',
      cornerTag1: 'हर परिवार',
      cornerTag2: 'सुरक्षित रहे...',
    },
    stages: {
      samjhoTitle: 'समझीं',
      samjhoSub: 'वॉइस AI साथी',
      samjhoDesc: 'बीमा के आसान भोजपुरी, हिन्दी आ गुजराती में आवाज के साथ समझीं।',
      samjhoCta: 'अभी समझीं',
      kharidoTitle: 'खरीदीं',
      kharidoSub: 'एजेंट फ्रॉड शील्ड',
      kharidoDesc: 'सत्यापित एजेंट के QR स्कैन करीं आ सुरक्षित तरीका से बीमा खरीदीं।',
      kharidoCta: 'सुरक्षित खरीदीं',
      bharosaTitle: 'भरोसा',
      bharosaSub: 'पॉलिसी हेल्थ स्कोर',
      bharosaDesc: 'अपन पॉलिसी के हेल्थ जाँचीं, रिमाइंडर पाईं, पॉलिसी बंद ना होखे।',
      bharosaCta: 'जाँच करीं',
      claimTitle: 'क्लेम',
      claimSub: '1 फोटो में क्लेम',
      claimDesc: 'मृत्यु प्रमाणपत्र के फोटो अपलोड करीं आ क्लेम के स्थिति ट्रैक करीं।',
      claimCta: 'क्लेम शुरू करीं',
    },
    impact: {
      title: 'हमर प्रभाव',
      sub: 'एक सुरक्षित भारत की ओर',
      families: 'परिवार',
      secureData: 'सुरक्षित डेटा',
      quickSupport: 'जल्दी मदद',
      whyTitle: 'SurakshaSetu काहे चुनीं?',
      reasons: [
        'बहुभाषी वॉइस AI (भोजपुरी, हिन्दी, गुजराती)',
        'QR कोड से सत्यापित एजेंट',
        'किफ़ायती माइक्रो बीमा विकल्प',
        'पॉलिसी हेल्थ स्कोर आ स्मार्ट रिमाइंडर',
        'AI-सहायक क्लेम प्रक्रिया',
      ],
      getStarted: 'मुफ़्त शुरू करीं',
      deserves1: 'काहेकि रउआ परिवार',
      deserves2: 'सबसे बढ़िया के हक़दार बा',
      poweredBy: 'द्वारा संचालित',
      trusted: 'भरोसेमंद आ सुरक्षित',
      transparent: 'साफ़-सुथरा प्रक्रिया',
      support247: '24×7 मदद',
      demoNote: 'डेमो मोड — खाली शैक्षिक उदाहरण',
    },
    shell: {
      home: 'होम',
      signOut: 'साइन आउट',
      logout: 'लॉगआउट',
      login: 'लॉगिन',
      needHelp: 'मदद चाहीं?',
      callText: 'कॉल 1800-267-9090',
      askAi: 'भा AI सहायक से पूछीं',
      secure: 'सुरक्षित',
      trusted: 'भरोसेमंद',
      demoMode: 'डेमो मोड',
      tagline: 'हर घर सुरक्षित, हर जीवन सुरक्षित',
    },
    ai: {
      title: 'समझीं — वॉइस AI साथी',
      subtitleLead: 'शैक्षिक',
      subtitleRest: 'बीमा जानकारी। कवनो मंज़ूरी भा क्लेम के गारंटी ना देवेला।',
      incomeLabel: 'अनुमानित महिना आय (INR) उदाहरण खातिर',
      dependentsLabel: 'परिवार में निर्भर लोग',
      welcome: 'नमस्ते! हम SurakshaSetu साथी बानी। रउआ भोजपुरी, हिन्दी, गुजराती भा अंग्रेज़ी में जीवन बीमा के बारे में पूछ सकिला।',
      quickBubble: 'कइसे मदद कर सकीला?',
      listen: 'सुनीं',
      promptsTitle: 'रउआ ई सवाल से शुरू कर सकिला:',
      prompts: [
        'हमरा जीवन बीमा समझ ना आवेला।',
        'टर्म इंश्योरेंस का होला?',
        'नॉमिनी के बन सकेला?',
        'ग्रेस पीरियड का होला?',
        'क्लेम कइसे शुरू होला?',
      ],
      placeholder: 'भोजपुरी में आपन सवाल लिखीं...',
      speakNow: 'अभी बोलीं',
      coverLabel: 'अनुमानित कवर:',
      escalated: 'मानव सलाहकार के भेज दिहल गइल',
    },
    login: {
      goHome: 'होम पर जाईं',
      taglinePre: 'एक प्लेटफ़ॉर्म। हर परिवार।',
      taglineHighlight: 'सुरक्षित।',
      hero1: 'अपन परिवार के',
      hero2: 'सुरक्षा, अब अउर आसान',
      heroSub: 'जीवन बीमा अब सबके खातिर – आसान, सुरक्षित आ अपन भाषा में।',
      welcomeBack: 'फेर से स्वागत बा!',
      createAccount: 'नया खाता बनाईं',
      subLogin: 'अपन SurakshaSetu खाता में लॉगिन करीं',
      subSignup: 'अपन मोबाइल नंबर से पंजीकरण करीं',
      mobileLabel: 'मोबाइल नंबर',
      mobilePlaceholder: 'आपन मोबाइल नंबर डालीं',
      passwordLabel: 'पासवर्ड / OTP',
      passwordPlaceholder: 'पासवर्ड भा डेमो OTP (123456) डालीं',
      rememberMe: 'हमरा याद रखीं',
      forgotPassword: 'पासवर्ड भुला गइनी?',
      loginBtn: 'लॉगिन',
      signupBtn: 'OTP के साथ आगे बढ़ीं',
      signingIn: 'लॉगिन हो रहल बा...',
      or: 'भा',
      whatsappBtn: 'WhatsApp से लॉगिन करीं',
      newUser: 'नया उपयोगकर्ता बानी?',
      haveAccount: 'पहिले से खाता बा?',
      createLink: 'खाता बनाईं',
      loginLink: 'लॉगिन करीं',
      demoPrefix: 'डेमो',
      otpWord: 'OTP',
      secure: 'सुरक्षित',
      trusted: 'भरोसेमंद',
      inclusive: 'समावेशी',
      footerTag: 'हर घर सुरक्षित, हर जीवन सुरक्षित',
    },
  },
  en: {
    nav: {
      home: 'Home',
      understand: 'Understand Insurance',
      explore: 'Explore Plans',
      services: 'Our Services',
      support: 'Support',
      login: 'Login / Sign Up',
    },
    hero: {
      badgeLeft: 'Insurance for All by 2047',
      badgeRight: 'Digital India Safety Initiative',
      line1: 'Understand, Buy, Claim —',
      line2: 'In Your Language, on WhatsApp.',
      sub: 'Life insurance made simple, safe, and trustworthy for every Indian family — village or city.',
      ctaWa: 'Start on WhatsApp',
      ctaVideo: 'Watch Video',
      cornerTag1: 'Every Family',
      cornerTag2: 'Stays Protected...',
    },
    stages: {
      samjhoTitle: 'Samjho',
      samjhoSub: 'Voice AI Saathi',
      samjhoDesc: 'Understand life insurance in simple Hindi, Gujarati, Bhojpuri, or English with voice.',
      samjhoCta: 'Learn Now',
      kharidoTitle: 'Kharido',
      kharidoSub: 'Agent Fraud Shield',
      kharidoDesc: 'Scan a verified agent QR code and buy insurance safely without fraud.',
      kharidoCta: 'Buy Safely',
      bharosaTitle: 'Bharosa',
      bharosaSub: 'Policy Health Score',
      bharosaDesc: 'Check your Policy Health Score and get timely reminders to avoid lapse.',
      bharosaCta: 'Check Now',
      claimTitle: 'Claim',
      claimSub: 'Claim in 1 Photo',
      claimDesc: 'Upload a death certificate photo and track your claim status easily.',
      claimCta: 'Start Claim',
    },
    impact: {
      title: 'Our Impact',
      sub: 'Towards a Protected India',
      families: 'Families',
      secureData: 'Secure Data',
      quickSupport: 'Quick Support',
      whyTitle: 'Why Choose SurakshaSetu?',
      reasons: [
        'Multilingual Voice AI (Hindi, Gujarati, Bhojpuri)',
        'Verified Agent with QR Code',
        'Affordable Micro Insurance',
        'Policy Health Score & Smart Reminders',
        'AI-Assisted Claim Process',
      ],
      getStarted: 'Get Started Free',
      deserves1: 'Because Your Family',
      deserves2: 'Deserves the Best',
      poweredBy: 'Powered by',
      trusted: 'Trusted & Secure',
      transparent: 'Transparent Process',
      support247: '24×7 Support',
      demoNote: 'Demo Mode — Educational illustration only',
    },
    shell: {
      home: 'Home',
      signOut: 'Sign out',
      logout: 'Logout',
      login: 'Login',
      needHelp: 'Need Help?',
      callText: 'Call 1800-267-9090',
      askAi: 'or Ask AI Assistant',
      secure: 'Secure',
      trusted: 'Trusted',
      demoMode: 'Demo Mode',
      tagline: 'Every Home Protected, Every Life Protected',
    },
    ai: {
      title: 'Samjho — Voice AI Saathi',
      subtitleLead: 'Educational',
      subtitleRest: 'insurance guidance. Never guarantees approval or claims.',
      incomeLabel: 'Approx. monthly income (INR) for needs illustration',
      dependentsLabel: 'Number of dependents',
      welcome: 'Hello! I am SurakshaSetu Saathi. Ask me anything about life insurance in English, Hindi, Gujarati, or Bhojpuri.',
      quickBubble: 'How can I help you?',
      listen: 'Listen',
      promptsTitle: 'Start with one of these questions:',
      prompts: [
        'I do not understand life insurance.',
        'What is term insurance?',
        'Who can be a nominee?',
        'What is a grace period?',
        'How do I start a claim?',
      ],
      placeholder: 'Ask in English, Hindi, Gujarati, or Bhojpuri',
      speakNow: 'Speak Now',
      coverLabel: 'Indicative cover:',
      escalated: 'Escalated to qualified human advisor',
    },
    login: {
      goHome: 'Go to Home',
      taglinePre: 'One Platform. Every Family.',
      taglineHighlight: 'Protected.',
      hero1: 'Protecting Your Family',
      hero2: 'Is Now Even Simpler',
      heroSub: 'Life insurance made simple, safe, and in your own language.',
      welcomeBack: 'Welcome Back!',
      createAccount: 'Create Account',
      subLogin: 'Login to your SurakshaSetu account',
      subSignup: 'Register with your mobile number',
      mobileLabel: 'Mobile Number',
      mobilePlaceholder: 'Enter your mobile number',
      passwordLabel: 'Password / OTP',
      passwordPlaceholder: 'Enter password or demo OTP (123456)',
      rememberMe: 'Remember Me',
      forgotPassword: 'Forgot Password?',
      loginBtn: 'Login',
      signupBtn: 'Continue with OTP',
      signingIn: 'Signing in...',
      or: 'OR',
      whatsappBtn: 'Login with WhatsApp',
      newUser: 'New User?',
      haveAccount: 'Already have an account?',
      createLink: 'Create Account',
      loginLink: 'Login',
      demoPrefix: 'Demo',
      otpWord: 'OTP',
      secure: 'Secure',
      trusted: 'Trusted',
      inclusive: 'Inclusive',
      footerTag: 'Every Home Protected, Every Life Protected',
    },
  },
};

/**
 * Shared lookup translating sidebar links, portal badges, and role labels
 * across Customer, Agent, Operations, and Admin portals.
 */
const LABEL_TRANSLATIONS: Record<string, Record<Lang, string>> = {
  'Customer Portal': { hi: 'ग्राहक पोर्टल', gu: 'ગ્રાહક પોર્ટલ', bho: 'ग्राहक पोर्टल', en: 'Customer Portal' },
  'Agent Portal': { hi: 'एजेंट पोर्टल', gu: 'એજન્ટ પોર્ટલ', bho: 'एजेंट पोर्टल', en: 'Agent Portal' },
  'Operations Portal': { hi: 'ऑपरेशंस पोर्टल', gu: 'ઓપરેશન્સ પોર્ટલ', bho: 'ऑपरेशंस पोर्टल', en: 'Operations Portal' },
  'Admin Portal': { hi: 'एडमिन पोर्टल', gu: 'એડમિન પોર્ટલ', bho: 'एडमिन पोर्टल', en: 'Admin Portal' },
  Dashboard: { hi: 'डैशबोर्ड', gu: 'ડૅશબોર્ડ', bho: 'डैशबोर्ड', en: 'Dashboard' },
  'My Policies': { hi: 'मेरी पॉलिसियाँ', gu: 'મારી પૉલિસીઓ', bho: 'हमर पॉलिसी', en: 'My Policies' },
  'Understand Insurance': { hi: 'बीमा समझें', gu: 'વીમો સમજો', bho: 'बीमा समझीं', en: 'Understand Insurance' },
  'Explore Insurance': { hi: 'बीमा खोजें', gu: 'વીમો જુઓ', bho: 'बीमा देखीं', en: 'Explore Insurance' },
  'Explore Plans': { hi: 'प्लान देखें', gu: 'પ્લાન જુઓ', bho: 'प्लान देखीं', en: 'Explore Plans' },
  'Verify Agent': { hi: 'एजेंट जाँचें', gu: 'એજન્ટ ચકાસો', bho: 'एजेंट जाँचीं', en: 'Verify Agent' },
  'Premium Payments': { hi: 'प्रीमियम भुगतान', gu: 'પ્રીમિયમ ચુકવણી', bho: 'प्रीमियम भुगतान', en: 'Premium Payments' },
  'Policy Health': { hi: 'पॉलिसी हेल्थ', gu: 'પૉલિસી હેલ્થ', bho: 'पॉलिसी हेल्थ', en: 'Policy Health' },
  'Start a Claim': { hi: 'क्लेम शुरू करें', gu: 'ક્લેમ શરૂ કરો', bho: 'क्लेम शुरू करीं', en: 'Start a Claim' },
  Notifications: { hi: 'सूचनाएँ', gu: 'સૂચનાઓ', bho: 'सूचना', en: 'Notifications' },
  'AI Assistant': { hi: 'AI सहायक', gu: 'AI સહાયક', bho: 'AI सहायक', en: 'AI Assistant' },
  'Agent Dashboard': { hi: 'एजेंट डैशबोर्ड', gu: 'એજન્ટ ડૅશબોર્ડ', bho: 'एजेंट डैशबोर्ड', en: 'Agent Dashboard' },
  'WhatsApp Simulator': { hi: 'WhatsApp सिम्युलेटर', gu: 'WhatsApp સિમ્યુલેટર', bho: 'WhatsApp सिम्युलेटर', en: 'WhatsApp Simulator' },
  'My Customers': { hi: 'मेरे ग्राहक', gu: 'મારા ગ્રાહકો', bho: 'हमर ग्राहक', en: 'My Customers' },
  Performance: { hi: 'प्रदर्शन', gu: 'પ્રદર્શન', bho: 'प्रदर्शन', en: 'Performance' },
  Agents: { hi: 'एजेंट', gu: 'એજન્ટો', bho: 'एजेंट', en: 'Agents' },
  'Operations Queue': { hi: 'ऑपरेशंस कतार', gu: 'ઓપરેશન્સ કતાર', bho: 'ऑपरेशंस कतार', en: 'Operations Queue' },
  'Insurance Plans': { hi: 'बीमा प्लान', gu: 'વીમા પ્લાન', bho: 'बीमा प्लान', en: 'Insurance Plans' },
  'WhatsApp Hub': { hi: 'WhatsApp हब', gu: 'WhatsApp હબ', bho: 'WhatsApp हब', en: 'WhatsApp Hub' },
  'Audit Logs': { hi: 'ऑडिट लॉग्स', gu: 'ઑડિટ લૉગ્સ', bho: 'ऑडिट लॉग्स', en: 'Audit Logs' },
  Customer: { hi: 'ग्राहक', gu: 'ગ્રાહક', bho: 'ग्राहक', en: 'Customer' },
  Agent: { hi: 'एजेंट', gu: 'એજન્ટ', bho: 'एजेंट', en: 'Agent' },
  Operations: { hi: 'ऑपरेशंस', gu: 'ઓપરેશન્સ', bho: 'ऑपरेशंस', en: 'Operations' },
  Admin: { hi: 'एडमिन', gu: 'એડમિન', bho: 'एडमिन', en: 'Admin' },
};

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: LangCopy;
  tr: (label: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'hi',
  setLang: () => undefined,
  t: COPY.hi,
  tr: (label) => LABEL_TRANSLATIONS[label]?.hi || label,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('hi');

  useEffect(() => {
    const saved = localStorage.getItem('ss_lang');
    if (saved === 'hi' || saved === 'gu' || saved === 'bho' || saved === 'en') {
      setLangState(saved);
      document.documentElement.lang = saved === 'bho' ? 'hi' : saved;
    }
  }, []);

  function setLang(next: Lang) {
    setLangState(next);
    if (typeof window !== 'undefined') {
      localStorage.setItem('ss_lang', next);
      document.documentElement.lang = next === 'bho' ? 'hi' : next;
    }
  }

  function tr(label: string): string {
    return (
      LABEL_TRANSLATIONS[label]?.[lang] ||
      EXTRA_TRANSLATIONS[label]?.[lang] ||
      label
    );
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: COPY[lang], tr }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
