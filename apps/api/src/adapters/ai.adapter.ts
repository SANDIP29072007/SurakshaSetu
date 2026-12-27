import { Injectable, Logger } from '@nestjs/common';
import { SupportedLanguage } from '@surakshasetu/shared';
import { DemoStoreService } from '../database/demo-store.service';

export interface AIResponse {
  reply: string;
  detectedLanguage: SupportedLanguage;
  referencedTopics: string[];
  escalateToHuman: boolean;
  needsEstimate?: {
    recommendedCoverInr: number;
    monthlyBudgetSuggestionInr: number;
    disclaimer: string;
  };
  mode: 'sandbox' | 'live';
}

const TERM_EXPLANATIONS: Record<
  string,
  Record<SupportedLanguage, string>
> = {
  life_insurance: {
    hi: 'Life insurance ek suraksha kavach hai jo aapke parivaar ko arthik sahara deta hai agar aapke saath kuch anhouni ho jaye.',
    gu: 'Life insurance ek suraksha kavach chhe je tamara parivar ne arthik madad aape chhe jo tamari sathe koi anbanav bane.',
    bho: 'Life insurance ek suraksha kavach ha je aapke parivaar ke arthik sahara dela agar aapke saath kuch ho jaye.',
    en: 'Life insurance is a financial safety net (suraksha kavach) that supports your family if something happens to you.',
  },
  term: {
    hi: 'Term insurance pure suraksha plan hai: kam premium mein parivaar ko bada cover milta hai. Maturity par paisa wapas nahi milta, par parivaar surakshit rehta hai.',
    gu: 'Term insurance pure suraksha plan chhe: ochha premium ma parivar ne motu cover male chhe.',
    bho: 'Term insurance pure suraksha plan ha: kam premium me parivaar ke bada cover milela.',
    en: 'Term insurance is pure life cover for a fixed term: affordable premiums with high family protection, without maturity payout.',
  },
  nominee: {
    hi: 'Nominee woh parivaar ka sadasya hota hai jise aapke baad claim ki rakam milti hai (jaise patni, pati, ya bachche).',
    gu: 'Nominee e parivar no sabhya chhe jene tamara pachi claim ni rakam male chhe.',
    bho: 'Nominee u parivaar ke sadasya ha jekra ke aapke baad claim ke paisa milela.',
    en: 'A nominee is the family member you designate to receive the claim payout.',
  },
  grace: {
    hi: 'Grace period due date ke baad 15–30 din ka extra samay hota hai jisme aap bina policy band hue premium bhar sakte hain.',
    gu: 'Grace period due date pachi 15–30 divas no extra samay chhe jema tame policy bandh thaya vagar premium bhari shako chho.',
    bho: 'Grace period due date ke baad 15-30 din ke extra samay hola jeme aap bina policy band bhail premium bhar sakela.',
    en: 'A grace period is an extra 15–30 days after the due date to pay your premium without losing coverage.',
  },
  claim: {
    hi: 'Claim shuru karne ke liye death certificate, policy number, aur nominee ke KYC/bank details chahiye hote hain. Insurer ke adhikari jaanch ke baad hi faisla lete hain.',
    gu: 'Claim sharu karva mate death certificate, policy number, ane nominee na KYC/bank details joie. Insurer adhikari tapas pachi j nirnay le chhe.',
    bho: 'Claim shuru kare khatir death certificate, policy number, aur nominee ke KYC/bank details chahi. Adhikari jaanch ke baad hi faisla lela.',
    en: 'To start a claim, submit the death certificate, policy number, and nominee KYC/bank details. Authorized human officers review every claim.',
  },
};

@Injectable()
export class AIProviderAdapter {
  private readonly logger = new Logger(AIProviderAdapter.name);

  constructor(private readonly demoStore: DemoStoreService) {}

  private async callGemini(params: {
    message: string;
    language: SupportedLanguage;
    monthlyIncomeInr?: number;
    dependents?: number;
  }): Promise<string | null> {
    const apiKey = process.env.AI_API_KEY;
    if (process.env.AI_PROVIDER !== 'gemini' || !apiKey) return null;

    const model = process.env.AI_MODEL || 'gemini-2.5-flash';
    const langName: Record<SupportedLanguage, string> = {
      hi: 'pure, simple Hindi written strictly in Devanagari script (हिन्दी)',
      gu: 'pure, simple Gujarati written strictly in Gujarati script (ગુજરાતી)',
      bho: 'pure, simple Bhojpuri written strictly in Devanagari script (भोजपुरी)',
      en: 'simple English',
    };

    const kbContext = this.demoStore.knowledgeBase
      .map((d) => `- ${d.title}: ${d.content}`)
      .join('\n');

    const systemPrompt = [
      'You are SurakshaSetu Saathi, a friendly life insurance education assistant for Indian families.',
      `Respond concisely (2-4 short sentences) in ${langName[params.language]}.`,
      'Rules:',
      '- Never guarantee policy approval or claim outcomes.',
      '- Never invent SBI Life product features or exact premiums.',
      '- Present numbers strictly as educational illustrations, not regulated financial advice.',
      '- Encourage human advisor escalation for legal, dispute, or complex cases.',
      'Approved Knowledge Base:',
      kbContext,
    ].join('\n');

    const userContext = params.monthlyIncomeInr
      ? `${params.message}\n(Context: approx monthly income ₹${params.monthlyIncomeInr}, dependents: ${params.dependents ?? 'not specified'})`
      : params.message;

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userContext }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 600,
            thinkingConfig: { thinkingBudget: 0 },
          },
        }),
        signal: AbortSignal.timeout(10000),
      });

      if (!res.ok) {
        this.logger.warn(`Gemini API returned ${res.status} — falling back to sandbox`);
        return null;
      }

      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      return text || null;
    } catch (err) {
      this.logger.warn(
        `Gemini API call failed (${(err as Error).message}) — falling back to sandbox`,
      );
      return null;
    }
  }

  detectLanguage(text: string, fallback: SupportedLanguage): SupportedLanguage {
    if (/[\u0A80-\u0AFF]/.test(text) || /\b(chhe|tamara|kem|shu|madad)\b/i.test(text)) {
      return SupportedLanguage.GU;
    }
    if (/\b(hamra|bhojpuri|khatir|hola|baani|raura|ka haal)\b/i.test(text)) {
      return SupportedLanguage.BHO;
    }
    if (/[\u0900-\u097F]/.test(text) || /\b(mujhe|samajh|parivaar|kya|kaise|namaste|nahi)\b/i.test(text)) {
      return SupportedLanguage.HI;
    }
    return fallback;
  }

  async chat(params: {
    message: string;
    language?: SupportedLanguage;
    monthlyIncomeInr?: number;
    dependents?: number;
  }): Promise<AIResponse> {
    // Respect explicit user-selected language unless the user typed in another Indic script.
    const lang = params.language
      ? /[\u0A80-\u0AFF]/.test(params.message)
        ? SupportedLanguage.GU
        : /[\u0900-\u097F]/.test(params.message)
          ? params.language === SupportedLanguage.BHO
            ? SupportedLanguage.BHO
            : SupportedLanguage.HI
          : params.language
      : this.detectLanguage(params.message, SupportedLanguage.HI);
    const lower = params.message.toLowerCase();
    const referencedTopics: string[] = [];

    // Retrieve matching KB topics
    for (const doc of this.demoStore.knowledgeBase) {
      if (
        lower.includes('term') ||
        lower.includes('grace') ||
        lower.includes('claim')
      ) {
        referencedTopics.push(doc.title);
      }
    }

    // Check escalation triggers (complex legal, dispute, or guaranteed-claim questions)
    const escalateToHuman =
      /\b(guarantee|pakka|court|dispute|lawyer|suicide|rejected|fraud)\b/i.test(
        params.message,
      );

    const hasLiveConfig =
      (process.env.AI_PROVIDER === 'gemini' || process.env.AI_PROVIDER === 'openai') &&
      Boolean(process.env.AI_API_KEY);

    if (escalateToHuman) {
      const msg: Record<SupportedLanguage, string> = {
        hi: 'Yeh ek mahatvapurna aur vishisht sawal hai. Main kisi claim ya policy approval ki guarantee nahi de sakta. Kripya hamare human advisor se baat karein — maine aapka request escalate kar diya hai.',
        gu: 'Aa ek mahatvano prashna chhe. Hu koi claim ke approval ni guarantee aapi shaku nahi. Krupaya amara human advisor sathe vat karo.',
        bho: 'Ee ek jaroori sawal ha. Hum kono claim ya approval ke guarantee na de sakila. Kripya hamar human advisor se baat kari.',
        en: 'This is a specialized question. I cannot guarantee policy approval or claim outcomes. I am connecting you to a qualified human advisor.',
      };
      return {
        reply: msg[lang],
        detectedLanguage: lang,
        referencedTopics: ['Human Advisor Escalation'],
        escalateToHuman: true,
        mode: hasLiveConfig ? 'live' : 'sandbox',
      };
    }

    const liveReply = await this.callGemini({
      message: params.message,
      language: lang,
      monthlyIncomeInr: params.monthlyIncomeInr,
      dependents: params.dependents,
    });

    let reply = liveReply || TERM_EXPLANATIONS.life_insurance[lang];
    if (!liveReply) {
      if (lower.includes('term') || lower.includes('sum assured')) {
        reply = TERM_EXPLANATIONS.term[lang];
      } else if (lower.includes('nominee')) {
        reply = TERM_EXPLANATIONS.nominee[lang];
      } else if (lower.includes('grace') || lower.includes('lapse')) {
        reply = TERM_EXPLANATIONS.grace[lang];
      } else if (lower.includes('claim') || lower.includes('death')) {
        reply = TERM_EXPLANATIONS.claim[lang];
      }
    }

    const disclaimers: Record<SupportedLanguage, string> = {
      en: 'Educational illustration only — not personalized regulated financial advice or a confirmed premium.',
      hi: 'Sirf educational udaharan hai — yeh personalized financial advice ya confirmed premium nahi hai.',
      gu: 'Fakt educational udaharan chhe — aa personalized financial advice ke confirmed premium nathi.',
      bho: 'Sirf educational udaharan ha — ee financial advice ya confirmed premium na ha.',
    };

    let needsEstimate: AIResponse['needsEstimate'];
    if (params.monthlyIncomeInr && params.monthlyIncomeInr > 0) {
      const annualIncome = params.monthlyIncomeInr * 12;
      const multiplier = params.dependents && params.dependents >= 3 ? 12 : 10;
      const recommendedCoverInr = annualIncome * multiplier;
      const monthlyBudgetSuggestionInr = Math.max(
        90,
        Math.round(params.monthlyIncomeInr * 0.01),
      );
      needsEstimate = {
        recommendedCoverInr,
        monthlyBudgetSuggestionInr,
        disclaimer: disclaimers[lang],
      };
      const inc = params.monthlyIncomeInr.toLocaleString('en-IN');
      const cov = recommendedCoverInr.toLocaleString('en-IN');
      const estimateText: Record<SupportedLanguage, string> = {
        en: ` Based on ₹${inc}/month income, an educational cover illustration is ~₹${cov}.`,
        hi: ` Aapki ₹${inc} mahine ki aay ke hisab se ek educational cover udaharan ~₹${cov} ho sakta hai.`,
        gu: ` Tamari ₹${inc} mahina ni aavak mujab ek educational cover udaharan ~₹${cov} hoi shake chhe.`,
        bho: ` Raura ₹${inc} mahina ke aay ke hisab se educational cover udaharan ~₹${cov} ho sakela.`,
      };
      reply += estimateText[lang];
    }

    return {
      reply,
      detectedLanguage: lang,
      referencedTopics:
        referencedTopics.length > 0 ? referencedTopics : ['Term Life Insurance Basics'],
      escalateToHuman: false,
      needsEstimate,
      mode: liveReply ? 'live' : 'sandbox',
    };
  }
}

