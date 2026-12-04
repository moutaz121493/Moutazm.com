// CV and page text that the CV admin page edits (reports.home.moutazm.com/cv-admin/).
// Plain JSON after `export default`: keep it that way so the admin page can read and write it.
export default {
  "links": {
    "email": "moutaz@moutazm.com",
    "linkedin": "https://www.linkedin.com/in/moutaz-mohammad-728356347/",
    "github": "https://github.com/moutaz121493"
  },
  "hero": {
    "kicker": {
      "en": "Wolfenbüttel, Germany",
      "de": "Wolfenbüttel, Deutschland",
      "ar": "فولفنبوتل، ألمانيا"
    },
    "title": {
      "en": "Applied AI & Embedded Systems Engineer",
      "de": "Ingenieur für angewandte KI & Embedded-Systeme",
      "ar": "مهندس ذكاء اصطناعي تطبيقي وأنظمة مدمجة"
    },
    "line": {
      "en": "measured RAG pipelines, guarded AI agents, and networks tested to ISO 16845-1.",
      "de": "gemessene RAG-Pipelines, abgesicherte KI-Agenten und nach ISO 16845-1 geprüfte Netzwerke.",
      "ar": "أنظمة RAG مقيسة، ووكلاء ذكاء اصطناعي محميون، وشبكات مُختبَرة وفق \u2066ISO 16845-1\u2069."
    },
    "keys": [
      {
        "en": "Applied AI & RAG",
        "de": "Angewandte KI & RAG",
        "ar": "الذكاء الاصطناعي التطبيقي و RAG"
      },
      {
        "en": "Embedded & CAN FD",
        "de": "Embedded & CAN FD",
        "ar": "الأنظمة المدمجة و CAN FD"
      },
      {
        "en": "Linux & zero-trust infra",
        "de": "Linux & Zero-Trust-Infrastruktur",
        "ar": "لينكس وبنية Zero Trust"
      }
    ]
  },
  "about": {
    "lead": {
      "en": "I like to understand systems from the inside, and then make them run themselves.",
      "de": "Ich will Systeme von innen verstehen – und sie dann selbstständig laufen lassen.",
      "ar": "أحب أن أفهم الأنظمة من الداخل، ثم أجعلها تعمل وحدها."
    },
    "body": [
      {
        "en": "I build production-minded AI systems with the test discipline of automotive engineering: cross-lingual hybrid RAG pipelines (BM25 + dense multilingual embeddings + Reciprocal Rank Fusion k = 60, 0.95 Recall@5 on 60 queries), zero-tool diagnostic agents with secret redaction, strict JSON-schema extraction, Human-in-the-Loop approval gates, atomic SQLite budget reservations, and automated CI evaluations.",
        "de": "Ich entwickle produktionsreife KI-Systeme mit der Prüfdisziplin aus dem Automotive-Engineering: sprachübergreifende hybride RAG-Pipelines (BM25 + mehrsprachige Embeddings + Reciprocal Rank Fusion k = 60, 0,95 Recall@5 auf 60 Fragen), Diagnose-Agenten ohne Tool-Zugriff mit Secret-Maskierung, strikte JSON-Schema-Extraktion, Human-in-the-Loop-Freigaben, atomare SQLite-Budgetreservierung und automatisierte CI-Evals.",
        "ar": "أبني أنظمة ذكاء اصطناعي جاهزة للإنتاج بانضباط اختبارات الأنظمة المدمجة: مسارات RAG هجينة عابرة للغات (BM25 + تضمينات متعددة اللغات + دمج الرتب التبادلي \u2066RRF (k = 60)\u2069 بنسبة استرجاع \u2066Recall@5 = 0.95\u2069 على 60 سؤالاً)، ووكلاء تشخيص بلا أدوات مع إخفاء الأسرار، ومخرجات JSON صارمة، وبوابات موافقة بشرية (HITL)، وحجز ميزانية ذري عبر SQLite، وتقييمات آلية في CI."
      },
      {
        "en": "In my day job since 2022 at an ISO/IEC 17025-accredited lab in Germany, I test CAN / CAN FD controllers against ISO 16845-1, debug microcontroller drivers on the wire, and write Python test-analysis tooling.",
        "de": "Hauptberuflich prüfe ich seit 2022 in einem nach ISO/IEC 17025 akkreditierten Prüflabor in Deutschland CAN-/CAN-FD-Controller nach ISO 16845-1, debugge Mikrocontroller-Treiber auf Bitebene und entwickle Python-Analysewerkzeuge.",
        "ar": "في عملي الأساسي منذ 2022 في مختبر معتمد وفق \u2066ISO/IEC 17025\u2069 في ألمانيا، أختبر وحدات تحكم \u2066CAN/CAN FD\u2069 وفق \u2066ISO 16845-1\u2069، وأُصلح أعطال مشغّلات (Drivers) المتحكمات الدقيقة، وأطوّر أدوات تحليل بـ Python."
      },
      {
        "en": "Across both worlds my rule is the same: measure retrieval and failure modes against a benchmark, enforce hard safety and cost boundaries in code, and ship systems that keep running unattended.",
        "de": "In beiden Welten gilt für mich dieselbe Regel: Qualität und Fehlergrenzen systematisch messen, Sicherheits- und Kostengrenzen hart im Code verankern und Systeme bauen, die zuverlässig durchlaufen.",
        "ar": "وفي العالمين أتّبع القاعدة نفسها: قياس الأداء وحدود الفشل بأرقام قابلة للتكرار، وفرض حواجز الأمان والتكلفة برمجياً، وبناء أنظمة تعمل وحدها بثبات."
      }
    ]
  },
  "contact": {
    "body": {
      "en": "Open to Applied AI, AI Infrastructure, and Intelligent Embedded roles in Germany.",
      "de": "Offen für Positionen in angewandter KI, KI-Infrastruktur und Intelligent Embedded Systems in Deutschland.",
      "ar": "متاح لأدوار الذكاء الاصطناعي التطبيقي وبنية الذكاء الاصطناعي والأنظمة المدمجة الذكية في ألمانيا."
    }
  },
  "experience": [
    {
      "org": "C&S group GmbH",
      "url": "https://www.cs-group.de/",
      "from": "2022",
      "to": "",
      "role": {
        "en": "Test Engineer",
        "de": "Prüf- & Testingenieur",
        "ar": "مهندس اختبار ومطابقة"
      },
      "place": {
        "en": "Wolfenbüttel, Germany",
        "de": "Wolfenbüttel",
        "ar": "فولفنبوتل، ألمانيا"
      },
      "blurb": {
        "en": "Test house and consultancy for automotive in-vehicle networks (ISO/IEC 17025-accredited lab).",
        "de": "Prüfhaus und Beratung für Fahrzeugnetzwerke (nach ISO/IEC 17025 akkreditiertes Prüflabor).",
        "ar": "مختبر اختبار واستشارات لشبكات السيارات الداخلية (مختبر معتمد وفق \u2066ISO/IEC 17025\u2069)."
      },
      "points": [
        {
          "en": "CAN / CAN FD conformance testing of the data link layer (ISO 16845-1).",
          "de": "Konformitätstests von CAN / CAN FD auf der Sicherungsschicht (ISO 16845-1).",
          "ar": "اختبارات المطابقة لـ \u2066CAN/CAN FD\u2069 على طبقة ربط البيانات (\u2066ISO 16845-1\u2069)."
        },
        {
          "en": "Bring-up, debugging and fixing of CAN / CAN FD controller drivers on automotive microcontrollers: RX/TX paths, mailbox handling and race conditions, bus-off handling, FD bit timing, transmitter delay compensation, clock configuration.",
          "de": "Inbetriebnahme, Debugging und Fehlerbehebung von CAN-/CAN-FD-Controller-Treibern auf Automotive-Mikrocontrollern: RX/TX-Pfade, Mailbox-Handling und Race Conditions, Bus-Off-Handling, FD-Bit-Timing, Transmitter Delay Compensation, Taktkonfiguration.",
          "ar": "تشغيل وتتبّع أعطال وإصلاح مشغّلات (Drivers) وحدات تحكم \u2066CAN/CAN FD\u2069 على المتحكمات الدقيقة للسيارات: مسارات الإرسال والاستقبال، إدارة الـ mailboxes وحالات التسابق، حالة bus-off، توقيت بِتّات FD، تعويض تأخير المرسِل (TDC)، وإعداد الساعة."
        },
        {
          "en": "Python tooling that automates test-result analysis and reporting.",
          "de": "Python-Tools zur automatisierten Auswertung von Testergebnissen und Berichterstellung.",
          "ar": "أدوات بايثون تؤتمت تحليل نتائج الاختبارات وكتابة التقارير."
        }
      ]
    }
  ],
  "education": [
    {
      "school": "Syrian Virtual University (online)",
      "degree": {
        "en": "M.Sc. Web Technologies",
        "de": "M.Sc. Web Technologies",
        "ar": "ماجستير تقانات الويب"
      },
      "when": {
        "en": "Expected Jul/Aug 2027",
        "de": "voraussichtlich Jul./Aug. 2027",
        "ar": "التخرج المتوقع تموز/آب 2027"
      },
      "note": {
        "en": "Thesis: RAG-based document Q&A, cross-lingual (Arabic/German), hybrid retrieval and evaluation.",
        "de": "Masterarbeit: RAG-basiertes Dokumenten-Q&A, sprachübergreifend (Arabisch/Deutsch), hybride Suche und Evaluation.",
        "ar": "رسالة الماجستير: نظام أسئلة وأجوبة على المستندات مبني على RAG، عابر للغات (عربي/ألماني)، مع بحث هجين وتقييم."
      }
    },
    {
      "school": "Yarmouk Private University, Syria",
      "degree": {
        "en": "B.Sc. Communications & Electronics Engineering",
        "de": "B.Sc. Nachrichtentechnik & Elektronik",
        "ar": "بكالوريوس هندسة الاتصالات والإلكترونيات"
      },
      "when": {
        "en": "2014 – 2019",
        "de": "2014 – 2019",
        "ar": "2014 – 2019"
      },
      "note": {
        "en": "German recognition (ZAB Statement of Comparability) in progress.",
        "de": "ZAB-Zeugnisbewertung beantragt.",
        "ar": "معادلة الشهادة في ألمانيا (ZAB) قيد الإجراء."
      }
    }
  ],
  "languages": [
    {
      "name": {
        "en": "Arabic",
        "de": "Arabisch",
        "ar": "العربية"
      },
      "level": {
        "en": "native",
        "de": "Muttersprache",
        "ar": "اللغة الأم"
      }
    },
    {
      "name": {
        "en": "German",
        "de": "Deutsch",
        "ar": "الألمانية"
      },
      "level": {
        "en": "B2",
        "de": "B2",
        "ar": "B2"
      }
    },
    {
      "name": {
        "en": "English",
        "de": "Englisch",
        "ar": "الإنكليزية"
      },
      "level": {
        "en": "C1",
        "de": "C1",
        "ar": "C1"
      }
    }
  ],
  "certifications": [
    {
      "name": "IBM AI Engineering Professional Certificate (Coursera)",
      "done": false,
      "target": false
    }
  ],
  "skills": [
    {
      "h": {
        "en": "Applied AI, RAG & Agentic Systems",
        "de": "Angewandte KI, RAG & Agentensysteme",
        "ar": "الذكاء الاصطناعي التطبيقي و RAG والوكلاء"
      },
      "items": [
        {
          "en": "Hybrid & cross-lingual RAG (BM25 + vectors + RRF)",
          "de": "Hybrides & sprachübergreifendes RAG (BM25 + Vektoren + RRF)",
          "ar": "استرجاع RAG هجين وعابر للغات (\u2066BM25 + Embeddings + RRF\u2069)"
        },
        {
          "en": "Multilingual embeddings (bge-m3, INT8 CPU)",
          "de": "Mehrsprachige Embeddings (bge-m3, INT8-quantisiert, CPU)",
          "ar": "تضمينات متعددة اللغات (\u2066bge-m3\u2069، مُكمَّم INT8 على CPU)"
        },
        {
          "en": "Automated LLM & RAG evals (Recall@k, MRR, faithfulness)",
          "de": "Automatisierte LLM- & RAG-Evals (Recall@k, MRR, Faithfulness)",
          "ar": "تقييم آلي لـ LLM و RAG (\u2066Recall@k, MRR\u2069 والالتزام بالمصادر)"
        },
        {
          "en": "Prompt-injection guardrails & PII/secret redaction",
          "de": "Prompt-Injection-Guardrails & Secret-Maskierung",
          "ar": "حواجز حقن الأوامر وإخفاء الأسرار والبيانات الحساسة"
        },
        {
          "en": "Agentic AI & Human-in-the-Loop (HITL) gates",
          "de": "Agentische KI & Human-in-the-Loop-Freigaben (HITL)",
          "ar": "وكلاء الذكاء الاصطناعي وبوابات الموافقة البشرية (HITL)"
        },
        {
          "en": "LLM APIs with strict JSON-schema output",
          "de": "LLM-APIs mit strikter JSON-Schema-Ausgabe",
          "ar": "واجهات LLM بمخرجات JSON schema صارمة"
        },
        {
          "en": "Atomic SQLite budget reservation & cost caps",
          "de": "Atomare SQLite-Budgetreservierung & Kostenlimits",
          "ar": "حجز ذري للميزانية وسقوف تكلفة عبر SQLite"
        },
        {
          "en": "Cloudflare Workers AI & FastAPI SSE streaming",
          "de": "Cloudflare Workers AI & FastAPI-SSE-Streaming",
          "ar": "بث SSE عبر FastAPI و Cloudflare Workers AI"
        },
        {
          "en": "n8n & WhatsApp Cloud API automation",
          "de": "n8n- & WhatsApp-Cloud-API-Automatisierung",
          "ar": "أتمتة n8n وواجهة WhatsApp Cloud API"
        }
      ]
    },
    {
      "h": {
        "en": "Python & tooling",
        "de": "Python & Tools",
        "ar": "بايثون والأدوات"
      },
      "items": [
        {
          "en": "Python",
          "de": "Python",
          "ar": "Python"
        },
        {
          "en": "Test automation",
          "de": "Testautomatisierung",
          "ar": "أتمتة الاختبارات"
        },
        {
          "en": "Log & result analysis",
          "de": "Log- & Ergebnisanalyse",
          "ar": "تحليل السجلات والنتائج"
        },
        {
          "en": "Report generation",
          "de": "Berichtsgenerierung",
          "ar": "توليد التقارير"
        },
        {
          "en": "CLI tools",
          "de": "CLI-Tools",
          "ar": "أدوات سطر الأوامر"
        },
        {
          "en": "FastAPI & microservices",
          "de": "FastAPI & Microservices",
          "ar": "FastAPI والخدمات المصغّرة"
        },
        {
          "en": "GitHub Actions CI",
          "de": "GitHub Actions CI",
          "ar": "التكامل المستمر (GitHub Actions)"
        }
      ]
    },
    {
      "h": {
        "en": "Embedded & automotive networks",
        "de": "Embedded & Fahrzeugnetzwerke",
        "ar": "الأنظمة المدمجة وشبكات السيارات"
      },
      "items": [
        {
          "en": "CAN / CAN FD (ISO 11898-1)",
          "de": "CAN / CAN FD (ISO 11898-1)",
          "ar": "\u2066CAN/CAN FD (ISO 11898-1)\u2069"
        },
        {
          "en": "ISO 16845-1 conformance",
          "de": "Konformität nach ISO 16845-1",
          "ar": "مطابقة \u2066ISO 16845-1\u2069"
        },
        {
          "en": "CAN FD controller drivers on MCUs",
          "de": "CAN-FD-Controller-Treiber auf MCUs",
          "ar": "مشغّلات متحكمات CAN FD على MCUs"
        },
        {
          "en": "Bit timing & Transmitter Delay Compensation (TDC)",
          "de": "Bit-Timing & Transmitter Delay Compensation (TDC)",
          "ar": "توقيت البِتّات وتعويض تأخير المرسِل (TDC)"
        },
        {
          "en": "Oscilloscope / bus analysis",
          "de": "Oszilloskop / Busanalyse",
          "ar": "راسم الإشارة / تحليل الناقل"
        },
        {
          "en": "LIN, Automotive Ethernet (basics)",
          "de": "LIN, Automotive Ethernet (Grundlagen)",
          "ar": "LIN و Automotive Ethernet (أساسيات)"
        }
      ]
    },
    {
      "h": {
        "en": "Linux, Docker & security",
        "de": "Linux, Docker & Sicherheit",
        "ar": "لينكس و Docker والأمان"
      },
      "items": [
        {
          "en": "Debian / Raspberry Pi OS",
          "de": "Debian / Raspberry Pi OS",
          "ar": "Debian / Raspberry Pi OS"
        },
        {
          "en": "Docker Compose",
          "de": "Docker Compose",
          "ar": "Docker Compose"
        },
        {
          "en": "systemd",
          "de": "systemd",
          "ar": "systemd"
        },
        {
          "en": "Zero Trust (Cloudflare Access, Tailscale)",
          "de": "Zero-Trust-Zugriff (Cloudflare Access, Tailscale)",
          "ar": "بنية Zero Trust (\u2066Cloudflare Access, Tailscale\u2069)"
        },
        {
          "en": "Backups & restore tests (restic)",
          "de": "Backups & Restore-Tests (restic)",
          "ar": "نسخ احتياطي واختبارات استرجاع (restic)"
        },
        {
          "en": "Monitoring & alerting",
          "de": "Monitoring & Alerting",
          "ar": "مراقبة وتنبيهات"
        }
      ]
    },
    {
      "h": {
        "en": "Web",
        "de": "Web",
        "ar": "الويب"
      },
      "items": [
        {
          "en": "HTML / CSS / JavaScript",
          "de": "HTML / CSS / JavaScript",
          "ar": "HTML / CSS / JavaScript"
        },
        {
          "en": "Static sites (Astro)",
          "de": "Statische Seiten (Astro)",
          "ar": "مواقع ثابتة (Astro)"
        },
        {
          "en": "i18n & RTL",
          "de": "i18n & RTL",
          "ar": "تعدد اللغات و RTL"
        },
        {
          "en": "Accessibility",
          "de": "Barrierefreiheit",
          "ar": "إمكانية الوصول"
        }
      ]
    }
  ],
  "now": [
    {
      "k": {
        "en": "Studying",
        "de": "Studium",
        "ar": "أدرس"
      },
      "v": {
        "en": "M.Sc. Web Technologies, thesis on cross-lingual RAG (Arabic ↔ German).",
        "de": "M.Sc. Web Technologies, Masterarbeit über sprachübergreifendes RAG (Arabisch ↔ Deutsch).",
        "ar": "ماجستير تقانات الويب، ورسالتي عن RAG عابر للغات (عربي ↔ ألماني)."
      }
    },
    {
      "k": {
        "en": "Learning",
        "de": "Lernen",
        "ar": "أتعلّم"
      },
      "v": {
        "en": "Learn, build, measure: each concept from the IBM AI Engineering path (then Google Cloud ML Engineer) is built for real on my Pi or this site, and only counts once an eval proves it.",
        "de": "Lernen, bauen, messen: Jedes Konzept aus dem IBM-AI-Engineering-Weg (danach Google Cloud ML Engineer) setze ich real auf meinem Pi oder dieser Website um; es zählt erst, wenn eine Evaluierung es belegt.",
        "ar": "أتعلّم، ثم أبني، ثم أقيس: كل مفهوم من مسار IBM AI Engineering (ثم Google Cloud ML Engineer) أطبّقه فعلياً على جهاز Pi أو هذا الموقع، ولا يُحتسب إلا بعد أن يثبته تقييم."
      }
    },
    {
      "k": {
        "en": "Building",
        "de": "Bauen",
        "ar": "أبني"
      },
      "v": {
        "en": "A measurable cross-lingual RAG system plus open-source n8n, Guarded Agent, and WhatsApp AI templates on Raspberry Pi 5.",
        "de": "Ein messbares sprachübergreifendes RAG-System sowie Open-Source-Templates für n8n, Guarded Agents und WhatsApp-KI auf dem Raspberry Pi 5.",
        "ar": "نظام RAG عابر للغات قابل للقياس، مع قوالب مفتوحة المصدر لـ n8n والوكلاء المحميين وواتساب على Raspberry Pi 5."
      }
    },
    {
      "k": {
        "en": "Next",
        "de": "Als Nächstes",
        "ar": "التالي"
      },
      "v": {
        "en": "An AI-engineering role in Germany, ideally where embedded systems and AI meet.",
        "de": "Eine AI-Engineering-Rolle in Deutschland, am liebsten dort, wo Embedded und KI zusammenkommen.",
        "ar": "وظيفة في هندسة الذكاء الاصطناعي في ألمانيا، والأفضل حيث تلتقي الأنظمة المدمجة بالذكاء الاصطناعي."
      }
    }
  ],
  "hobbies": [
    {
      "icon": "sport",
      "h": {
        "en": "Sports",
        "de": "Sport",
        "ar": "الرياضة"
      },
      "v": {
        "en": "Gym and swimming. Training is a system too: small steps, measured, every week.",
        "de": "Fitnessstudio und Schwimmen. Auch Training ist ein System: kleine Schritte, gemessen, jede Woche.",
        "ar": "الجيم والسباحة. التمرين نظام أيضاً: خطوات صغيرة، مقيسة، كل أسبوع."
      }
    },
    {
      "icon": "code",
      "h": {
        "en": "Programming & tech",
        "de": "Programmieren & Technik",
        "ar": "البرمجة والتقنية"
      },
      "v": {
        "en": "Designing self-hosted systems, AI agents, and hardware tools at home — engineered cleanly so they run unattended.",
        "de": "Selbst gehostete Systeme, KI-Agenten und Hardware-Tools zu Hause entwerfen – sauber gebaut, damit sie wartungsarm durchlaufen.",
        "ar": "تصميم أنظمة ذاتية الاستضافة ووكلاء ذكاء اصطناعي وأدوات عتادية في البيت — مبنية بإتقان لتعمل وحدها بثبات."
      }
    },
    {
      "icon": "travel",
      "h": {
        "en": "Travel",
        "de": "Reisen",
        "ar": "السفر"
      },
      "v": {
        "en": "Berlin and Germany's old towns, Switzerland, Paris, Spain and Turkey. Every new city is a new system to read.",
        "de": "Berlin und Deutschlands Altstädte, die Schweiz, Paris, Spanien und die Türkei. Jede neue Stadt ist ein neues System zum Lesen.",
        "ar": "برلين ومدن ألمانيا القديمة، سويسرا، باريس، إسبانيا وتركيا. كل مدينة جديدة نظام جديد أتعلّم قراءته."
      }
    }
  ]
};
