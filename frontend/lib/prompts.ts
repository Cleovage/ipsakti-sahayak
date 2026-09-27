import type { ConsultationPrompt, Language } from "./types";

export const STARTERS: Record<Language, ConsultationPrompt[]> = {
  en: [
    { eyebrow: "PATENT + BIODIVERSITY", label: "An Ashwagandha formulation", question: "Do I need NBA approval to patent a new Ashwagandha tablet formulation?" },
    { eyebrow: "TRADITIONAL KNOWLEDGE", label: "Classical formulation rights", question: "Can I patent a classical Ayurvedic formulation as such?" },
    { eyebrow: "INTERNATIONAL FILING", label: "Filing abroad via PCT", question: "What must I disclose when filing this patent abroad via PCT?" },
  ],
  hi: [
    { eyebrow: "पेटेंट + जैव विविधता", label: "अश्वगंधा पेटेंट", question: "क्या मुझे अश्वगंधा पेटेंट के लिए NBA की स्वीकृति चाहिए?" },
    { eyebrow: "पारंपरिक ज्ञान", label: "शास्त्रीय आयुर्वेदिक सूत्र", question: "क्या मैं शास्त्रीय आयुर्वेदिक सूत्र का पेटेंट करा सकता हूँ?" },
    { eyebrow: "अंतर्राष्ट्रीय फाइलिंग", label: "विदेश में फाइलिंग", question: "PCT के माध्यम से विदेश में पेटेंट कैसे दायर करें?" },
  ],
};
