// Own-time projects only. No IPs, hostnames, tunnel IDs or anything from work.
// status: live | web | progress | planned (web = runs in the browser). tool: optional interactive parts on the project page (list). repo: null until a clean public repo exists.

export const projects = [
  {
    slug: "moutaz-home",
    status: "live",
    repo: null,
    tags: ["Raspberry Pi 5", "Docker", "Zero Trust", "restic", "Monitoring"],
    flow: ["Phone / laptop", "Tailscale · Cloudflare Access", "Reverse proxy + TLS", "Services", "3-2-1 backups"],
    en: {
      title: "Moutaz Home",
      tagline: "A self-hosted homelab on a Raspberry Pi 5 that runs, backs up and watches itself.",
      problem: "I wanted my passwords, documents and budget at home instead of in a dozen clouds, without opening my home network to the internet and without a setup that breaks silently.",
      decisions: [
        "Zero Trust instead of open ports: private services are only reachable over Tailscale; the one public entry sits behind Cloudflare Tunnel + Access with country and bot rules.",
        "3-2-1 encrypted backups (local HDD, Google Drive, Cloudflare R2) plus a monthly automatic restore test that compares SHA-256 hashes. A backup is only real once it was restored.",
        "Network-wide ad and tracker blocking with a recursive DNS resolver, pushed to every device through the VPN.",
        "Monitoring with push alerts split into two channels: things that are broken, and everything else.",
      ],
      evidence: {"asof": "Measured on 30 Nov 2026", "stats": [["99.99%", "uptime across 14 web, DNS and port checks in the last 30 days (238,718 checks)"], ["3 / 3", "backup copies passed the last monthly restore test (1 Nov 2026)"], ["23", "health checks in Uptime Kuma"], ["2.2 GB", "of 4 GB RAM free with 15 containers running"]], "limits": ["The restore test restores 20 random files from each copy, compares their hashes and checks the password-vault database. It samples; it does not restore everything.", "Lowest service in the last 30 days: Paperless at 99.89%.", "On 30 Nov 2026 a swap storm froze the Pi. Every service with a RAM cap now also has a swap cap.", "One Raspberry Pi, no hardware redundancy: the tested backups are the safety net."]},
      learned: [
        "Reliability is mostly boring details: power supplies, USB disks that disconnect, and timers that must not overlap.",
        "Write down every decision. The documentation is part of the system.",
      ],
    },
    de: {
      title: "Moutaz Home",
      tagline: "Ein selbst gehostetes Homelab auf einem Raspberry Pi 5, das sich selbst betreibt, sichert und überwacht.",
      problem: "Ich wollte Passwörter, Dokumente und Budget zu Hause statt in einem Dutzend Clouds – ohne mein Heimnetz ins Internet zu öffnen und ohne ein Setup, das unbemerkt kaputtgeht.",
      decisions: [
        "Zero Trust statt offener Ports: Private Dienste sind nur über Tailscale erreichbar; der einzige öffentliche Zugang liegt hinter Cloudflare Tunnel + Access mit Länder- und Bot-Regeln.",
        "Verschlüsselte 3-2-1-Backups (lokale HDD, Google Drive, Cloudflare R2) plus ein monatlicher automatischer Restore-Test mit Prüfsummenvergleich. Ein Backup zählt erst, wenn es wiederhergestellt wurde.",
        "Netzwerkweites Blockieren von Werbung und Trackern mit rekursivem DNS-Resolver, per VPN an jedes Gerät verteilt.",
        "Monitoring mit Push-Benachrichtigungen in zwei Kanälen: Dinge, die kaputt sind – und alles andere.",
      ],
      evidence: {"asof": "Gemessen am 30.11.2026", "stats": [["99,99\u00A0%", "Verfügbarkeit über 14 Web-, DNS- und Port-Checks in den letzten 30 Tagen (238.718 Checks)"], ["3 / 3", "Backup-Kopien bestanden den letzten monatlichen Restore-Test (01.11.2026)"], ["23", "Health-Checks in Uptime Kuma"], ["2,2\u00A0GB", "von 4\u00A0GB RAM frei bei 15 laufenden Containern"]], "limits": ["Der Restore-Test stellt 20 zufällige Dateien pro Kopie wieder her, vergleicht ihre SHA-256-Hashes und prüft die Datenbank des Passwort-Tresors. Er prüft Stichproben, nicht alles.", "Schwächster Dienst der letzten 30 Tage: Paperless mit 99,89\u00A0%.", "Am 30.11.2026 hat Swap-Thrashing den Pi eingefroren. Jeder Dienst mit RAM-Limit hat jetzt auch ein Swap-Limit.", "Ein Raspberry Pi, keine Hardware-Redundanz: Die getesteten Backups sind das Sicherheitsnetz."]},
      learned: [
        "Zuverlässigkeit besteht vor allem aus langweiligen Details: Netzteile, USB-Platten, die sich trennen, und Timer, die sich nicht überschneiden dürfen.",
        "Jede Entscheidung aufschreiben. Die Dokumentation ist Teil des Systems.",
      ],
    },
    ar: {
      title: "Moutaz Home",
      tagline: "مختبر منزلي على Raspberry Pi 5 يشغّل نفسه وينسخ نفسه احتياطياً ويراقب نفسه.",
      problem: "أردت كلمات السر والمستندات والميزانية في البيت بدل عشرات الخدمات السحابية، من دون فتح شبكة البيت على الإنترنت، ومن دون نظام يتعطّل بصمت.",
      decisions: [
        "مبدأ Zero Trust بدل المنافذ المفتوحة: الخدمات الخاصة متاحة فقط عبر Tailscale، والمدخل العام الوحيد خلف Cloudflare Tunnel و Access مع قواعد للدول والبوتات.",
        "نسخ احتياطي مشفّر بنظام 3-2-1 (قرص محلي، Google Drive، Cloudflare R2) مع اختبار استرجاع آلي شهري يقارن البصمات. النسخة الاحتياطية لا تُحسب إلا بعد استرجاعها.",
        "حجب الإعلانات والمتتبّعات على مستوى الشبكة مع خادم DNS تكراري، يصل لكل جهاز عبر الـ VPN.",
        "مراقبة مع إشعارات على قناتين: ما هو معطّل، وكل ما عداه.",
      ],
      evidence: {"asof": "قيست في 30 تشرين الثاني 2026", "stats": [["99.99%", "نسبة التشغيل عبر 14 فحصاً للويب وDNS والمنافذ خلال آخر 30 يوماً (238,718 فحصاً)"], ["3 / 3", "نسخ احتياطية نجحت في آخر اختبار استرجاع شهري (1 تشرين الثاني 2026)"], ["23", "فحصاً للصحة في Uptime Kuma"], ["2.2 GB", "متاحة من 4 GB ذاكرة مع 15 حاوية تعمل"]], "limits": ["اختبار الاسترجاع يستعيد 20 ملفاً عشوائياً من كل نسخة، يقارن بصمات SHA-256، ويفحص قاعدة بيانات مدير كلمات المرور. إنه عيّنة، لا استرجاع كامل.", "أضعف خدمة خلال آخر 30 يوماً: Paperless بنسبة \u206699.89%\u2069.", "في 30 تشرين الثاني 2026 جمّدت عاصفة swap الجهاز. كل خدمة لها حد للذاكرة صار لها حد للـ swap أيضاً.", "جهاز Raspberry Pi واحد بلا عتاد احتياطي: النسخ الاحتياطية المختبَرة هي شبكة الأمان."]},
      learned: [
        "الاعتمادية في الغالب تفاصيل مملّة: مزوّدات الطاقة، أقراص USB تنفصل، ومؤقّتات يجب ألا تتداخل.",
        "اكتب كل قرار. التوثيق جزء من النظام.",
      ],
    },
  },
  {
    slug: "paperless-ai",
    status: "live",
    repo: null,
    tags: ["LLM", "Structured output", "Python", "Paperless-ngx", "Cost guard"],
    flow: ["Scan / upload", "OCR", "LLM, no tools, JSON schema", "Title · type · amount · deadline", "Reminder push"],
    en: {
      title: "Paperless AI",
      tagline: "German paperwork filed by an LLM: title, sender, type, amount, deadline, and a short summary in Arabic.",
      problem: "German letters arrive constantly, and deadlines hide in long paragraphs. I wanted every document sorted and every deadline reminded, without reading each one twice.",
      decisions: [
        "The model gets no tools and answers only through a strict JSON schema. Document text is treated as data, never as instructions.",
        "One model call per document does everything (classification, amounts, deadlines, tax relevance), which keeps cost predictable.",
        "A hard monthly budget with a shared lock: every AI feature reserves its maximum cost before calling and records the real cost after.",
        "It never overwrites values I corrected by hand.",
      ],
      evidence: {
        asof: "Verified in production on the Raspberry Pi 5",
        stats: [
          ["1 call", "single zero-tool structured JSON-schema pass per scanned German document"],
          ["0 tools", "document OCR text is treated strictly as passive data, never executable instructions"],
          ["$20 / mo", "shared atomic SQLite budget cap reserved upfront before every LLM call"],
          ["0", "manual metadata edits overwritten (human-corrected fields are permanently respected)"],
        ],
        limits: [
          "Poorly scanned or crumpled thermal receipts with degraded OCR still need manual amount verification.",
          "Runs on demand when scanning mail rather than watching a folder continuously to preserve RAM on the 4 GB Pi 5.",
        ],
      },
      learned: [
        "Structured output plus validation beats clever prompting.",
        "Cost control has to be designed in from the first line, not added later.",
      ],
    },
    de: {
      title: "Paperless AI",
      tagline: "Deutscher Papierkram, abgelegt von einem LLM: Titel, Absender, Typ, Betrag, Frist und eine kurze Zusammenfassung auf Arabisch.",
      problem: "Deutsche Briefe kommen ständig, und Fristen verstecken sich in langen Absätzen. Ich wollte jedes Dokument sortiert und an jede Frist erinnert werden – ohne alles zweimal zu lesen.",
      decisions: [
        "Das Modell bekommt keine Tools und antwortet nur über ein striktes JSON-Schema. Dokumenttext ist Daten, niemals Anweisung.",
        "Ein Modellaufruf pro Dokument erledigt alles (Klassifizierung, Beträge, Fristen, Steuerrelevanz) – so bleiben die Kosten planbar.",
        "Ein hartes Monatsbudget mit gemeinsamer Sperre: Jede KI-Funktion reserviert vor dem Aufruf ihre Maximalkosten und bucht danach die echten Kosten.",
        "Von Hand korrigierte Werte werden nie überschrieben.",
      ],
      evidence: {
        asof: "Im Produktivbetrieb auf dem Raspberry Pi 5 geprüft",
        stats: [
          ["1 Aufruf", "einzelner JSON-Schema-Durchlauf komplett ohne Tools pro gescanntem Brief"],
          ["0 Tools", "OCR-Text wird strikt als passive Datenquelle behandelt, niemals als Anweisung"],
          ["$20 / Mon.", "gemeinsames atomares SQLite-Kostenlimit mit Vorab-Reservierung vor jedem Aufruf"],
          ["0", "überschriebene manuelle Korrekturen (manuell gepflegte Felder haben immer Vorrang)"],
        ],
        limits: [
          "Stark zerknitterte Belege mit schwacher OCR-Qualität erfordern weiterhin eine kurze Sichtprüfung bei Beträgen.",
          "Läuft gezielt auf Abruf beim Scannen statt als dauerhafter Hintergrunddienst, um auf dem 4-GB-Pi-5 RAM zu sparen.",
        ],
      },
      learned: [
        "Strukturierte Ausgabe plus Validierung schlägt cleveres Prompting.",
        "Kostenkontrolle gehört von der ersten Zeile an ins Design, nicht später dazu.",
      ],
    },
    ar: {
      title: "Paperless AI",
      tagline: "أوراق ألمانية يرتّبها نموذج لغوي: العنوان، المرسِل، النوع، المبلغ، الموعد النهائي، وملخص قصير بالعربي.",
      problem: "الرسائل الألمانية لا تتوقف، والمواعيد النهائية مختبئة في فقرات طويلة. أردت كل مستند مرتّباً وكل موعد مذكَّراً به، من دون أن أقرأ كل شيء مرتين.",
      decisions: [
        "النموذج بلا أدوات ويجيب فقط عبر JSON schema صارم. نص المستند بيانات، وليس تعليمات أبداً.",
        "استدعاء واحد للنموذج لكل مستند يقوم بكل شيء (التصنيف، المبالغ، المواعيد، الصلة بالضرائب)، فتبقى التكلفة متوقّعة.",
        "ميزانية شهرية صارمة بقفل مشترك: كل ميزة ذكاء اصطناعي تحجز أقصى تكلفتها قبل الاستدعاء وتسجّل التكلفة الحقيقية بعده.",
        "لا يكتب أبداً فوق قيمة صحّحتها بيدي.",
      ],
      evidence: {
        asof: "مُتحقّق منه في التشغيل الفعلي على Raspberry Pi 5",
        stats: [
          ["استدعاء واحد", "تمريرة JSON schema منظمة واحدة بلا أي أدوات لكل مستند ممسوح"],
          ["0 أدوات", "يُعامل نص OCR كبيانات خاملة تماماً وليس كأوامر قابلة للتنفيذ"],
          ["$20 / شهر", "سقف ميزانية ذري مشترك بـ SQLite يُحجز مسبقاً قبل كل استدعاء"],
          ["0", "تعديلات يدوية تم الكتابة فوقها (الحقول المصححة يدوياً محمية دائماً)"],
        ],
        limits: [
          "الإيصالات الحرارية الباهتة ذات جودة المسح الضعيفة ما زالت تحتاج لمراجعة سريعة للمبلغ.",
          "يعمل عند الطلب وقت المسح الضوئي بدلاً من العمل المستمر في الخلفية توفيراً لذاكرة Pi 5 ‏(4 GB).",
        ],
      },
      learned: [
        "المخرجات المنظّمة مع التحقق أفضل من الـ prompts الذكية.",
        "ضبط التكلفة يجب أن يكون جزءاً من التصميم من أول سطر، لا إضافة لاحقة.",
      ],
    },
  },
  {
    slug: "diag-agent",
    status: "live",
    repo: "https://github.com/moutaz121493/diag-agent",
    tags: ["Privilege separation", "Redaction", "LLM", "systemd", "Uptime Kuma"],
    flow: ["Monitor: DOWN", "Re-check after 2 min", "Whitelisted evidence + redaction", "LLM with no tools", "Push: cause + fix"],
    en: {
      title: "Self-diagnosing server",
      tagline: "When a service goes down, the server collects evidence, an LLM diagnoses it, and I get one message with the cause and the fix.",
      problem: "An alert that says only \"DOWN\" at 3 a.m. starts a long search through logs. I wanted the first ten minutes of that search done before I even look at my phone.",
      decisions: [
        "Privilege separation: a deterministic collector runs a fixed whitelist of read-only commands; the config can only select built-in checks, never commands.",
        "Secrets are redacted before anything leaves the collector (tokens, passwords, e-mail addresses, push topics, long blobs), and the redaction has tests.",
        "The model runs as an unprivileged user with no tools. It diagnoses only; it never executes a fix.",
        "Flap protection, rate limits and its own monthly cost cap inside the shared AI budget.",
      ],
      evidence: {"asof": "Measured on 4 Dec 2026", "stats": [["67", "diagnosis reports in 42 days (21 Oct – 2 Dec 2026)"], ["~16", "distinct problems behind them"], ["33 / 67", "reports with a high-confidence root cause"], ["0", "commands run by the AI: it only diagnoses"]], "incident": {"h": "A real incident · 20 Nov 2026", "steps": [["Alert", "Uptime Kuma: Paperless DOWN, HTTP 400."], ["Evidence", "The container was healthy, but Django logged DisallowedHost: the server's private address was missing from ALLOWED_HOSTS. The container had been recreated 8 minutes earlier."], ["Diagnosis", "High confidence: add the address to PAPERLESS_ALLOWED_HOSTS and recreate the container, without a wildcard so host-header checks stay on. It also linked a failing search-index job to the same cause."], ["Fix", "I applied exactly that by hand. The agent itself changed nothing."]]}, "limits": ["Until 1 Dec 2026 it diagnosed again every 30 minutes while a problem lasted: one exhausted API quota produced 21 near-identical reports, a failing scraper job 12 more. Fixed: now one report per incident, plus one fresh diagnosis if a monitor is still down after 24 hours.", "15 of 67 reports end in \"cause unclear\" with low confidence. That is on purpose: it says so instead of guessing.", "Two early diagnoses called a healthy disk read-only, because the sandboxed agent saw its own read-only view. It now reads the host's mount table."]},
      learned: [
        "Letting an LLM help with operations is safe when the system around it is designed so that it cannot do anything.",
        "Good evidence matters more than a bigger model: filtering logs to warnings and errors halved the input and improved the answers.",
      ],
    },
    de: {
      title: "Selbstdiagnostizierender Server",
      tagline: "Fällt ein Dienst aus, sammelt der Server Belege, ein LLM stellt die Diagnose, und ich bekomme eine Nachricht mit Ursache und Lösung.",
      problem: "Ein Alarm, der um 3 Uhr nachts nur \"DOWN\" sagt, startet eine lange Suche in Logs. Ich wollte die ersten zehn Minuten dieser Suche erledigt haben, bevor ich aufs Handy schaue.",
      decisions: [
        "Privilegientrennung: Ein deterministischer Collector führt eine feste Whitelist von Lesebefehlen aus; die Konfiguration wählt nur eingebaute Checks, niemals Befehle.",
        "Geheimnisse werden geschwärzt, bevor etwas den Collector verlässt (Tokens, Passwörter, E-Mail-Adressen, Push-Topics, lange Blobs) – mit Tests für die Schwärzung.",
        "Das Modell läuft als unprivilegierter Nutzer ohne Tools. Es diagnostiziert nur und führt nie eine Lösung aus.",
        "Flapping-Schutz, Ratenlimits und ein eigenes Monatslimit innerhalb des gemeinsamen KI-Budgets.",
      ],
      evidence: {"asof": "Gemessen am 04.12.2026", "stats": [["67", "Diagnoseberichte in 42 Tagen (21.10. – 02.12.2026)"], ["~16", "unterschiedliche Probleme dahinter"], ["33 / 67", "Berichte mit Ursache in hoher Konfidenz"], ["0", "Befehle durch die KI ausgeführt: sie diagnostiziert nur"]], "incident": {"h": "Ein echter Vorfall · 20.11.2026", "steps": [["Alarm", "Uptime Kuma: Paperless DOWN, HTTP 400."], ["Belege", "Der Container war gesund, aber Django meldete DisallowedHost: Die private Adresse des Servers fehlte in ALLOWED_HOSTS. Der Container war 8 Minuten vorher neu erstellt worden."], ["Diagnose", "Hohe Konfidenz: Adresse in PAPERLESS_ALLOWED_HOSTS eintragen und den Container neu erstellen, ohne Wildcard, damit die Host-Header-Prüfung aktiv bleibt. Sie verknüpfte auch einen fehlschlagenden Suchindex-Job mit derselben Ursache."], ["Lösung", "Genau so habe ich es von Hand umgesetzt. Der Agent selbst hat nichts verändert."]]}, "limits": ["Bis zum 01.12.2026 diagnostizierte er alle 30 Minuten neu, solange ein Problem andauerte: Ein erschöpftes API-Kontingent erzeugte 21 fast gleiche Berichte, ein fehlschlagender Scraper-Job 12 weitere. Behoben: jetzt ein Bericht pro Vorfall, plus eine neue Diagnose, wenn ein Monitor nach 24 Stunden noch ausgefallen ist.", "15 von 67 Berichten enden mit „Ursache unklar“ und niedriger Konfidenz. Das ist gewollt: Er sagt es, statt zu raten.", "Zwei frühe Diagnosen hielten eine gesunde Platte für schreibgeschützt, weil der abgeschottete Agent seine eigene schreibgeschützte Sicht sah. Jetzt liest er die Mount-Tabelle des Hosts."]},
      learned: [
        "Ein LLM im Betrieb einzusetzen ist sicher, wenn das System drumherum so gebaut ist, dass es nichts tun kann.",
        "Gute Belege sind wichtiger als ein größeres Modell: Logs auf Warnungen und Fehler zu filtern halbierte den Input und verbesserte die Antworten.",
      ],
    },
    ar: {
      title: "خادم يشخّص نفسه",
      tagline: "حين تتوقف خدمة، يجمع الخادم الأدلة، ويشخّصها نموذج لغوي، وتصلني رسالة واحدة فيها السبب والحل.",
      problem: "تنبيه يقول \"DOWN\" فقط في الثالثة فجراً يعني بحثاً طويلاً في السجلات. أردت أن تكون أول عشر دقائق من هذا البحث منجزة قبل أن أنظر إلى هاتفي.",
      decisions: [
        "فصل الصلاحيات: جامع أدلة حتمي ينفّذ قائمة ثابتة من أوامر القراءة فقط، والإعدادات تختار من فحوص جاهزة ولا تحتوي أوامر أبداً.",
        "إخفاء الأسرار قبل أن يغادر أي شيء الجامع (التوكنات، كلمات السر، البريد، قنوات الإشعارات، الكتل الطويلة)، مع اختبارات للإخفاء.",
        "النموذج يعمل كمستخدم بلا صلاحيات وبلا أدوات. يشخّص فقط ولا ينفّذ أي إصلاح.",
        "حماية من الانقطاعات العابرة، وحدود للتكرار، وسقف تكلفة شهري خاص ضمن ميزانية الذكاء الاصطناعي المشتركة.",
      ],
      evidence: {"asof": "قيست في 4 كانون الأول 2026", "stats": [["67", "تقرير تشخيص خلال 42 يوماً (21 تشرين الأول – 2 كانون الأول 2026)"], ["⁦~16⁩", "مشكلة مختلفة وراءها"], ["33 / 67", "تقريراً بسبب جذري بثقة عالية"], ["0", "أوامر نفّذها الذكاء الاصطناعي: هو يشخّص فقط"]], "incident": {"h": "حادثة حقيقية · 20 تشرين الثاني 2026", "steps": [["التنبيه", "Uptime Kuma: خدمة Paperless متوقفة، HTTP 400."], ["الأدلة", "الحاوية سليمة، لكن Django سجّل DisallowedHost: عنوان الخادم الخاص غير موجود في ALLOWED_HOSTS. وكانت الحاوية قد أعيد إنشاؤها قبل 8 دقائق."], ["التشخيص", "بثقة عالية: أضف العنوان إلى PAPERLESS_ALLOWED_HOSTS وأعد إنشاء الحاوية، بدون wildcard كي يبقى فحص الـ Host مفعّلاً. وربط أيضاً فشل مهمة فهرسة البحث بالسبب نفسه."], ["الإصلاح", "طبّقت ذلك بيدي حرفياً. الوكيل نفسه لم يغيّر شيئاً."]]}, "limits": ["حتى 1 كانون الأول 2026 كان يعيد التشخيص كل 30 دقيقة ما دامت المشكلة قائمة: حصة API منتهية أنتجت 21 تقريراً شبه متطابق، ومهمة جمع بيانات فاشلة 12 تقريراً آخر. تم الإصلاح: الآن تقرير واحد لكل حادثة، وتشخيص جديد واحد إذا بقيت الخدمة متوقفة بعد 24 ساعة.", "15 من 67 تقريراً تنتهي بـ \"السبب غير واضح\" وبثقة منخفضة. هذا مقصود: يقول ذلك بدل التخمين.", "تشخيصان مبكران اعتبرا قرصاً سليماً للقراءة فقط، لأن الوكيل المعزول رأى نسخته المقيّدة. صار الآن يقرأ جدول الأقراص من النظام المضيف."]},
      learned: [
        "استخدام نموذج لغوي في التشغيل آمن حين يكون النظام حوله مصمماً بحيث لا يستطيع فعل شيء.",
        "الأدلة الجيدة أهم من نموذج أكبر: تصفية السجلات إلى التحذيرات والأخطاء خفّضت المدخلات للنصف وحسّنت الأجوبة.",
      ],
    },
  },
  {
    slug: "home-rag",
    status: "progress",
    repo: "https://github.com/moutaz121493/arabic-rag-ingest",
    tags: ["RAG", "Hybrid retrieval", "Multilingual embeddings", "Evaluation", "Master's thesis"],
    flow: ["Question (AR / DE / EN)", "Router: docs or numbers", "Keyword + vector search → fusion", "Answer with citations", "Evaluation set"],
    en: {
      title: "Home RAG · Master's thesis",
      tagline: "Ask questions in Arabic about German documents and get answers with sources, measured, not guessed.",
      problem: "Reading a document is easy for today's models. Choosing the right document is the hard part: across languages, as the archive grows, and for questions that need a sum rather than a paragraph.",
      decisions: [
        "Clean text before any vector: an Arabic ingestion layer finds reversed lam-alef pairs, shaped letter forms and reversed digit runs, repairs what it can and sends broken PDFs to OCR instead of indexing garbage. Open source as arabic-rag-ingest (82 tests).",
        "Hybrid retrieval: keyword search (exact invoice numbers, names) plus multilingual vectors (Arabic question → German letter), merged with reciprocal rank fusion.",
        "Embeddings run locally on small hardware, so documents never leave the house; only the selected passages go to the answering model.",
        "Numeric questions go to predefined, parameterised queries. The model never writes free SQL.",
        "Everything is measured on an evaluation set: Recall@k, MRR, answer faithfulness, latency and cost per question.",
      ],
      evidence: {"asof": "Measured on 1 Dec 2026 · public site version", "stats": [["0.95", "Recall@5 on 60 questions, 20 each in English, German and Arabic, with hybrid retrieval (EN 0.95 · DE 0.95 · AR 0.95)"], ["0.83", "Recall@5 with keyword search alone on the same 60 questions (MRR 0.79 vs 0.91 hybrid)"], ["166 ms", "median time to embed a question with bge-m3 on Workers AI"], ["12 / 12", "injection attempts blocked before any model call; 1 of 6 harmless look-alikes were blocked too"]], "incident": {"h": "Where the thesis stands", "steps": [["Built", "A home version runs on my Raspberry Pi over my own German documents: SQLite FTS5 keyword search plus multilingual-e5-small vectors (int8, on the CPU), merged with reciprocal rank fusion."], ["Measured", "The same retrieval design answers questions about my work on this site. The numbers above come from that version; scripts/rag-eval.mjs re-runs them."], ["Still open", "The thesis evaluation on real German household documents: keyword, vector, hybrid and reranked retrieval, compound-word tokenizers, answer faithfulness, latency and cost per question."]]}, "limits": ["The site corpus is small (147 passages about one person), so these numbers are an upper bound, not a thesis result.", "3 of 60 questions missed: “Where do you work right now?”, “Bei welcher Firma arbeitest du?”, “أين تعمل حالياً؟”. The passage about my current job ranked below broader “Now” and “About” passages.", "The guard is a list of patterns. It blocked a harmless “Could you act as a technical lead in a small team?” as a role hijack, and a new phrasing of an attack can get past it.", "I wrote the questions and the expected passages myself; there is no independent annotator yet."]},
      learned: ["Keyword search alone reaches 0.83: it fails on paraphrases and on questions that share no words with the page. Adding vectors closes most of that gap.", "Vectors can also push an exact fact below a broader passage. That is why the thesis tests a reranker next."],
    },
    de: {
      title: "Home RAG · Masterarbeit",
      tagline: "Fragen auf Arabisch über deutsche Dokumente stellen und Antworten mit Quellen bekommen – gemessen, nicht geraten.",
      problem: "Ein Dokument zu lesen ist für heutige Modelle leicht. Schwer ist es, das richtige Dokument zu finden: sprachübergreifend, bei wachsendem Archiv und für Fragen, die eine Summe statt eines Absatzes brauchen.",
      decisions: [
        "Sauberer Text vor jedem Vektor: Eine arabische Ingestion-Schicht erkennt vertauschte Lam-Alif-Paare, Präsentationsformen und umgedrehte Ziffernfolgen, repariert, was möglich ist, und schickt defekte PDFs zur OCR, statt Unsinn zu indexieren. Open Source als arabic-rag-ingest (82 Tests).",
        "Hybride Suche: Stichwortsuche (exakte Rechnungsnummern, Namen) plus mehrsprachige Vektoren (arabische Frage → deutscher Brief), zusammengeführt mit Reciprocal Rank Fusion.",
        "Embeddings laufen lokal auf kleiner Hardware, Dokumente verlassen das Haus nicht; nur die ausgewählten Passagen gehen an das Antwortmodell.",
        "Zahlenfragen laufen über vordefinierte, parametrisierte Abfragen. Das Modell schreibt nie freies SQL.",
        "Alles wird an einem Evaluationsset gemessen: Recall@k, MRR, Treue zur Quelle, Latenz und Kosten pro Frage.",
      ],
      evidence: {"asof": "Gemessen am 01.12.2026 · öffentliche Version auf dieser Website", "stats": [["0,95", "Recall@5 bei 60 Fragen, je 20 auf Englisch, Deutsch und Arabisch, mit hybrider Suche (EN 0,95 · DE 0,95 · AR 0,95)"], ["0,83", "Recall@5 nur mit Stichwortsuche bei denselben 60 Fragen (MRR 0,79 gegenüber 0,91 hybrid)"], ["166 ms", "Median, um eine Frage mit bge-m3 auf Workers AI einzubetten"], ["12 / 12", "Injection-Versuche, die vor jedem Modellaufruf blockiert wurden; 1 von 6 harmlosen, ähnlich klingenden Fragen wurden ebenfalls blockiert"]], "incident": {"h": "Stand der Masterarbeit", "steps": [["Gebaut", "Eine Version läuft zu Hause auf meinem Raspberry Pi über meine eigenen deutschen Dokumente: SQLite-FTS5-Stichwortsuche plus multilingual-e5-small-Vektoren (int8, auf der CPU), zusammengeführt mit Reciprocal Rank Fusion."], ["Gemessen", "Dasselbe Retrieval-Design beantwortet auf dieser Website Fragen zu meiner Arbeit. Die Zahlen oben stammen von dieser Version; scripts/rag-eval.mjs misst sie erneut."], ["Noch offen", "Die Evaluation der Arbeit auf echten deutschen Haushaltsdokumenten: Stichwort-, Vektor-, hybride und gererankte Suche, Tokenizer für Komposita, Treue zur Quelle, Latenz und Kosten pro Frage."]]}, "limits": ["Der Korpus der Website ist klein (147 Passagen über eine Person). Die Zahlen sind daher eine Obergrenze, kein Ergebnis der Arbeit.", "3 von 60 Fragen verfehlt: „Where do you work right now?“, „Bei welcher Firma arbeitest du?“, „أين تعمل حالياً؟“. Die Passage zu meiner aktuellen Stelle landete hinter allgemeineren Passagen („Aktuell“, „Über mich“).", "Der Guard ist eine Liste von Mustern. Er blockierte die harmlose Frage „Could you act as a technical lead in a small team?“ als Rollen-Übernahme, und eine neue Formulierung eines Angriffs kann durchrutschen.", "Fragen und erwartete Passagen habe ich selbst geschrieben; einen unabhängigen Annotator gibt es noch nicht."]},
      learned: ["Stichwortsuche allein erreicht 0,83: Sie scheitert an Umschreibungen und an Fragen, die kein Wort mit der Seite teilen. Vektoren schließen den größten Teil dieser Lücke.", "Vektoren können aber auch einen exakten Fakt hinter eine allgemeinere Passage schieben. Deshalb testet die Arbeit als Nächstes einen Reranker."],
    },
    ar: {
      title: "Home RAG · رسالة الماجستير",
      tagline: "اسأل بالعربي عن مستندات ألمانية واحصل على أجوبة مع مصادرها، مقيسة لا مخمّنة.",
      problem: "قراءة المستند سهلة على النماذج اليوم. الصعب هو اختيار المستند الصحيح: عبر اللغات، ومع نمو الأرشيف، ولأسئلة تحتاج مجموعاً لا فقرة.",
      decisions: [
        "نص نظيف قبل أي متجه: طبقة استيعاب عربية تكتشف أزواج اللام ألف المعكوسة وأشكال الحروف المتصلة والأرقام المقلوبة، وتصلح ما يمكن إصلاحه، وترسل ملفات PDF التالفة إلى OCR بدل فهرسة نص فاسد. مفتوحة المصدر باسم ⁦arabic-rag-ingest⁩ ‏(82 اختباراً).",
        "بحث هجين: بحث بالكلمات (أرقام فواتير، أسماء) مع متجهات متعددة اللغات (سؤال عربي ← رسالة ألمانية)، مدموجة بـ reciprocal rank fusion.",
        "الـ embeddings تعمل محلياً على عتاد صغير، فلا تغادر المستندات البيت؛ فقط المقاطع المختارة تذهب لنموذج الإجابة.",
        "الأسئلة الرقمية تذهب لاستعلامات جاهزة بمعاملات. النموذج لا يكتب SQL حرّاً أبداً.",
        "كل شيء يُقاس على مجموعة تقييم: Recall@k و MRR والأمانة للمصادر والزمن والتكلفة لكل سؤال.",
      ],
      evidence: {"asof": "قيست في 1 كانون الأول 2026 · النسخة العامة على هذا الموقع", "stats": [["0.95", "Recall@5 على 60 سؤالاً، 20 بكل من الإنجليزية والألمانية والعربية، بالبحث الهجين (EN 0.95 · DE 0.95 · AR 0.95)"], ["0.83", "Recall@5 بالبحث بالكلمات وحده على الأسئلة الـ60 نفسها (MRR 0.79 مقابل 0.91 للهجين)"], ["166 ms", "الوسيط لتحويل السؤال إلى متجه بنموذج bge-m3 على Workers AI"], ["12 / 12", "محاولة حقن حُجبت قبل أي استدعاء للنموذج؛ وحُجب أيضاً 1 من 6 أسئلة بريئة تشبهها"]], "incident": {"h": "أين وصلت الرسالة", "steps": [["مبني", "نسخة تعمل في البيت على Raspberry Pi فوق مستنداتي الألمانية: بحث بالكلمات عبر SQLite FTS5 مع متجهات multilingual-e5-small ‏(int8 على المعالج)، مدموجة بـ reciprocal rank fusion."], ["مقيس", "نفس تصميم الاسترجاع يجيب على هذا الموقع عن أسئلة حول عملي. الأرقام أعلاه من هذه النسخة، ويعيد scripts/rag-eval.mjs قياسها."], ["لم يُقس بعد", "تقييم الرسالة على مستندات منزلية ألمانية حقيقية: البحث بالكلمات والمتجهات والهجين ومع إعادة الترتيب، ومقسّمات الكلمات الألمانية المركّبة، والأمانة للمصادر، والزمن والتكلفة لكل سؤال."]]}, "limits": ["مجموعة نصوص الموقع صغيرة (147 مقطعاً عن شخص واحد)، لذا هذه الأرقام حدّ أعلى وليست نتيجة الرسالة.", "أخطأ 3 من 60 سؤالاً: «Where do you work right now?»، «Bei welcher Firma arbeitest du?»، «أين تعمل حالياً؟». جاء مقطع عملي الحالي بعد مقاطع أعمّ («الآن» و«نبذة»).", "الحماية قائمة من الأنماط: حجبت سؤالاً بريئاً «Could you act as a technical lead in a small team?» على أنه انتحال دور، وقد تمرّ صياغة جديدة لهجوم.", "كتبت الأسئلة والمقاطع المتوقعة بنفسي؛ لا يوجد مراجع مستقل بعد."]},
      learned: ["البحث بالكلمات وحده يصل إلى 0.83: يفشل مع إعادة الصياغة ومع الأسئلة التي لا تشترك بكلمة مع الصفحة. إضافة المتجهات تسدّ معظم هذه الفجوة.", "لكن المتجهات قد تدفع حقيقة دقيقة خلف مقطع أعمّ، ولهذا تختبر الرسالة مُعيد ترتيب (reranker) في الخطوة التالية."],
    },
  },
  {
    slug: "can-tools",
    status: "web",
    tool: ["can-timing", "can-frame"],
    repo: "https://github.com/moutaz121493/canfd-bittiming",
    tags: ["CAN FD", "Bit timing", "Browser", "Open source"],
    flow: ["Clock + bit rates", "Bit-timing solver", "Sample point & TDC", "Registers + Linux command", "Next: frame decoder"],
    en: {
      title: "CAN tools",
      tagline: "A CAN FD bit-timing calculator and a frame builder that run entirely in the browser and are checked bit for bit against two other encoders.",
      problem: "Choosing CAN FD bit timing (prescaler, segments, sample point, transmitter delay compensation) is error-prone and usually done in spreadsheets. A clear visual tool helps.",
      decisions: [
        "Built only from public standards, in my own time.",
        "Pure client-side: no server, no cost, works offline.",
        "Shows every intermediate value, so the result can be checked by hand.",
      ],
      evidence: {"asof": "Checked on 1 Dec 2026", "stats": [["1,000", "of 1,000 random CAN FD frames: this site's two encoders match bit for bit (308 of them with CRC-21)"], ["692", "of 692 CRC-17 frames also match a separately written Python encoder"], ["1,000", "of 1,000 injected single-bit faults rejected by the receiver (stuff, form or CRC error)"], ["91", "of 91 checks pass in the C library canfd-bittiming (gcc and clang, with ASan/UBSan in CI)"]], "incident": {"h": "Method · reproducible with scripts/can-crosscheck.mjs", "steps": [["Generate", "1,000 base-format frames from a fixed seed: random IDs, all 16 DLC lengths, and all-0x00 / all-0xFF payloads for worst-case stuffing (up to 104 stuff bits)."], ["Compare", "The home-page encoder, the frame builder on this page and the Python encoder must give the same bit stream and the same CRC."], ["Break", "In every frame one random bit between SOF and the end of the CRC is flipped. The receiver has to reject it."], ["Bit timing", "The calculator's results are the test vectors of the C library: segments, NBTP/DBTP register values and TDCO, checked in CI on every push."]]}, "limits": ["I wrote all three encoders from ISO 11898-1. Agreement proves consistency, not conformance. The next step is comparing against frames from a commercial CAN FD controller.", "The cross-check covers 11-bit base frames. Extended 29-bit frames in the builder are not part of it yet.", "Register limits follow the Bosch M_CAN. Other controllers have other ranges, and oscillator tolerance is not checked."]},
      learned: [
        "Most clock and bit-rate pairs have only a few exact settings. Using the same prescaler in both phases narrows them down further, so it is worth showing the alternatives.",
        "TDC is only allowed with a data prescaler of 1 or 2, so the clock frequency decides early whether high data rates are possible.",
      ],
    },
    de: {
      title: "CAN-Tools",
      tagline: "Ein Rechner für CAN-FD-Bit-Timing und ein Frame-Builder, die komplett im Browser laufen und Bit für Bit gegen zwei weitere Encoder geprüft sind.",
      problem: "CAN-FD-Bit-Timing (Prescaler, Segmente, Sample Point, Transmitter Delay Compensation) zu wählen ist fehleranfällig und passiert meist in Tabellen. Ein klares visuelles Tool hilft.",
      decisions: [
        "Nur aus öffentlichen Standards gebaut, in meiner Freizeit.",
        "Rein clientseitig: kein Server, keine Kosten, funktioniert offline.",
        "Zeigt jeden Zwischenwert, damit das Ergebnis von Hand prüfbar ist.",
      ],
      evidence: {"asof": "Geprüft am 01.12.2026", "stats": [["1.000", "von 1.000 zufälligen CAN-FD-Frames: Die beiden Encoder dieser Website stimmen Bit für Bit überein (308 davon mit CRC-21)"], ["692", "von 692 CRC-17-Frames stimmen auch mit einem separat geschriebenen Python-Encoder überein"], ["1.000", "von 1.000 eingefügten Einzelbitfehlern lehnt der Empfänger ab (Stuff-, Form- oder CRC-Fehler)"], ["91", "von 91 Prüfungen der C-Bibliothek canfd-bittiming bestanden (gcc und clang, in der CI mit ASan/UBSan)"]], "incident": {"h": "Methode · reproduzierbar mit scripts/can-crosscheck.mjs", "steps": [["Erzeugen", "1.000 Frames im Basisformat aus festem Seed: zufällige IDs, alle 16 DLC-Längen und Nutzdaten nur aus 0x00 bzw. 0xFF für maximales Stuffing (bis zu 104 Stuff-Bits)."], ["Vergleichen", "Der Encoder der Startseite, der Frame-Builder auf dieser Seite und der Python-Encoder müssen denselben Bitstrom und dieselbe CRC liefern."], ["Stören", "In jedem Frame wird ein zufälliges Bit zwischen SOF und dem Ende der CRC gekippt. Der Empfänger muss den Frame ablehnen."], ["Bit-Timing", "Die Ergebnisse des Rechners sind die Testvektoren der C-Bibliothek: Segmente, NBTP/DBTP-Registerwerte und TDCO, bei jedem Push in der CI geprüft."]]}, "limits": ["Alle drei Encoder habe ich selbst nach ISO 11898-1 geschrieben. Übereinstimmung zeigt Konsistenz, keine Konformität. Der nächste Schritt ist der Vergleich mit Frames eines kommerziellen CAN-FD-Controllers.", "Der Abgleich deckt Basis-Frames mit 11-Bit-ID ab. Erweiterte 29-Bit-Frames im Builder sind noch nicht enthalten.", "Die Registergrenzen folgen dem Bosch M_CAN. Andere Controller haben andere Bereiche, und die Oszillatortoleranz wird nicht geprüft."]},
      learned: [
        "Die meisten Paare aus Takt und Bitrate haben nur wenige exakte Einstellungen. Ein gemeinsamer Prescaler für beide Phasen schränkt sie weiter ein, deshalb lohnt es sich, die Alternativen zu zeigen.",
        "TDC ist nur mit Daten-Prescaler 1 oder 2 erlaubt. Der Takt entscheidet also früh, ob hohe Datenraten möglich sind.",
      ],
    },
    ar: {
      title: "أدوات CAN",
      tagline: "حاسبة لتوقيت بِتّات CAN FD ومُنشئ إطارات يعملان بالكامل داخل المتصفح، ومفحوصان بتّاً ببت مقابل مُرمّزين آخرين.",
      problem: "اختيار توقيت بِتّات CAN FD (المقسّم، المقاطع، نقطة أخذ العيّنة، تعويض تأخير المرسِل) عرضة للخطأ ويتم غالباً بجداول. أداة بصرية واضحة تساعد.",
      decisions: [
        "مبنية فقط من المعايير العامة، في وقتي الخاص.",
        "تعمل في المتصفح بالكامل: بلا خادم، بلا تكلفة، وتعمل دون اتصال.",
        "تعرض كل قيمة وسيطة لتمكن مراجعة النتيجة يدوياً.",
      ],
      evidence: {"asof": "فُحصت في 1 كانون الأول 2026", "stats": [["1,000", "من 1,000 إطار CAN FD عشوائي: يتطابق مُرمّزا هذا الموقع بتّاً ببت (308 منها بـ CRC-21)"], ["692", "من 692 إطار CRC-17 تتطابق أيضاً مع مُرمّز Python مكتوب بشكل منفصل"], ["1,000", "من 1,000 خطأ في بت واحد أُدخل عمداً رفضها المستقبِل (خطأ stuff أو form أو CRC)"], ["91", "من 91 فحصاً تنجح في مكتبة C ‏canfd-bittiming ‏(gcc و clang، مع ASan/UBSan في CI)"]], "incident": {"h": "الطريقة · قابلة لإعادة التنفيذ عبر scripts/can-crosscheck.mjs", "steps": [["التوليد", "1,000 إطار بالصيغة الأساسية من بذرة ثابتة: معرّفات عشوائية، كل أطوال DLC الـ16، وبيانات كلها 0x00 أو 0xFF لأسوأ حالة حشو (حتى 104 بتّات حشو)."], ["المقارنة", "مُرمّز الصفحة الرئيسية ومُنشئ الإطارات في هذه الصفحة ومُرمّز Python يجب أن تعطي نفس سلسلة البتات ونفس CRC."], ["الإفساد", "في كل إطار يُقلب بت عشوائي بين SOF ونهاية CRC، ويجب أن يرفضه المستقبِل."], ["توقيت البتات", "نتائج الحاسبة هي متجهات الاختبار لمكتبة C: المقاطع وقيم سجلات NBTP/DBTP و TDCO، وتُفحص في CI مع كل push."]]}, "limits": ["كتبت المُرمّزات الثلاثة بنفسي من ISO 11898-1. التطابق يثبت الاتساق لا المطابقة للمعيار. الخطوة التالية مقارنتها بإطارات من متحكّم CAN FD تجاري.", "الفحص يغطي الإطارات الأساسية بمعرّف 11 بت. الإطارات الموسّعة بـ 29 بت في المُنشئ ليست مشمولة بعد.", "حدود السجلات تتبع Bosch M_CAN. المتحكمات الأخرى لها نطاقات مختلفة، وتفاوت المذبذب غير مفحوص."]},
      learned: [
        "معظم أزواج الساعة والسرعة لها إعدادات دقيقة قليلة فقط، واستخدام نفس المقسّم في المرحلتين يقلّلها أكثر، لذلك من المفيد عرض البدائل.",
        "تعويض تأخير المرسِل مسموح فقط مع مقسّم بيانات 1 أو 2، لذا تحدّد الساعة مبكراً إن كانت السرعات العالية ممكنة.",
      ],
    },
  },
  {
    slug: "pi-n8n-ai-stack",
    status: "oss",
    tool: ["ai-visual"],
    repo: "https://github.com/moutaz121493/pi-n8n-ai-stack",
    tags: ["n8n", "Raspberry Pi 5", "Docker Compose", "Workflow Automation", "Template"],
    flow: ["Webhook / Cron", "Cloudflare Tunnel", "n8n (Queue / SQLite)", "Guarded Agent API", "Validated Workflow JSON"],
    en: {
      title: "n8n AI stack for Raspberry Pi",
      tagline: "Hardened ARM64 n8n infrastructure template for Raspberry Pi 5 with CI-validated agentic workflows.",
      problem: "Most self-hosted n8n examples are single-container setups with open ports, no memory caps, and unvalidated workflow exports. I wanted a reusable template built for small ARM64 boards.",
      decisions: [
        "Ships two profiles: production queue mode (PostgreSQL + Redis + worker) and a lightweight 4 GB Pi 5 profile (SQLite + 384 MB memory cap).",
        "Loopback-only binding with an optional Cloudflare Tunnel profile and N8N_BLOCK_ENV_ACCESS_IN_NODE enabled.",
        "Includes 3 sanitized agentic workflow templates validated in CI for schema integrity and zero leaked secrets or private IPs.",
      ],
      evidence: {
        asof: "Measured on Raspberry Pi 5 & verified in GitHub Actions CI",
        stats: [
          ["0.6 s", "end-to-end webhook → n8n → guarded agent → structured answer measured on Pi 5"],
          ["130 MB", "measured n8n footprint under the 384 MB ARM64 container memory cap"],
          ["3 / 3", "workflow JSON templates verified in CI for schema validity and zero leaked secrets/IPs"],
          ["0", "public inbound ports required (loopback bind + optional Cloudflare Tunnel profile)"],
        ],
        limits: [
          "The SQLite lightweight profile targets single-node 4 GB boards; high-concurrency webhook bursts require the included Postgres + Redis queue profile.",
        ],
      },
      learned: [
        "Explicit memory limits and execution pruning matter more on a 4 GB Pi than raw throughput.",
        "Treating n8n workflows as CI-checked code prevents accidental credential leaks.",
      ],
    },
    de: {
      title: "n8n-KI-Stack für den Raspberry Pi",
      tagline: "Gehärtetes ARM64-Infrastruktur-Template für n8n auf dem Raspberry Pi 5 mit CI-geprüften Agent-Workflows.",
      problem: "Die meisten Self-Hosting-Beispiele für n8n sind einfache Einzelcontainer mit offenen Ports, ohne Speicherlimits und ohne geprüfte Workflow-Exporte. Ich wollte ein wiederverwendbares Template für kleine ARM64-Boards.",
      decisions: [
        "Zwei Profile inklusive: Produktions-Queue-Modus (PostgreSQL + Redis + Worker) und ein leichtes 4-GB-Pi-5-Profil (SQLite + 384 MB RAM-Limit).",
        "Bindung nur an Localhost mit optionalem Cloudflare-Tunnel-Profil und aktiviertem N8N_BLOCK_ENV_ACCESS_IN_NODE.",
        "Enthält 3 bereinigte Agent-Workflow-Templates, die per CI auf Schema-Validität und fehlende Secrets oder private IPs geprüft werden.",
      ],
      evidence: {
        asof: "Gemessen auf Raspberry Pi 5 & geprüft in GitHub Actions CI",
        stats: [
          ["0,6 s", "Webhook → n8n → Guarded Agent → strukturierte Antwort gemessen auf dem Pi 5"],
          ["130 MB", "gemessener RAM-Bedarf im 384-MB-ARM64-Containerlimit"],
          ["3 / 3", "Workflow-Templates bestehen den automatischen CI-Scan auf Secrets & private IPs"],
          ["0", "offene Eingangsports nötig (Localhost-Bindung + optionales Cloudflare-Tunnel-Profil)"],
        ],
        limits: [
          "Das leichte SQLite-Profil ist für 4-GB-Einzelknoten ausgelegt; hohe Webhook-Parallelität nutzt das mitgelieferte Postgres-+-Redis-Queue-Profil.",
        ],
      },
      learned: [
        "Klare Speicherlimits und Execution-Pruning sind auf einem 4-GB-Pi wichtiger als roher Durchsatz.",
        "n8n-Workflows wie CI-geprüften Code zu behandeln verhindert versehentliche Secret-Leaks.",
      ],
    },
    ar: {
      title: "منظومة n8n للذكاء الاصطناعي على Raspberry Pi",
      tagline: "قالب بنية تحتية محصّن لتشغيل n8n على Raspberry Pi 5 (ARM64) مع قوالب أتمتة مفحوصة عبر CI.",
      problem: "معظم أمثلة n8n الذاتية هي حاوية واحدة بمنافذ مفتوحة وبلا حدود للذاكرة أو فحص لملفات الـ workflows. أردت قالباً قابلاً لإعادة الاستخدام ومصمماً لأجهزة ARM64 الصغيرة.",
      decisions: [
        "يوفّر وضعين: وضع الإنتاج بالطوابير (PostgreSQL + Redis + Worker) ووضع خفيف لـ Raspberry Pi 5 بذاكرة 4 GB (SQLite + حد 384 MB).",
        "ربط محلي فقط (loopback) مع خيار Cloudflare Tunnel وتفعيل عزل المتغيرات البيئية داخل العقد.",
        "يتضمن 3 قوالب workflows نظيفة تُفحص تلقائياً في CI للتأكد من صحة البنية وخلوها من المفاتيح أو العناوين الخاصة.",
      ],
      evidence: {
        asof: "مقاس على Raspberry Pi 5 ومفحوص عبر GitHub Actions CI",
        stats: [
          ["0.6 ث", "من webhook عبر n8n والوكيل المحمي حتى الإجابة المنظمة على Pi 5"],
          ["130 MB", "استهلاك الذاكرة الفعلي ضمن سقف الحاوية البالغ 384 MB"],
          ["3 / 3", "قوالب تجتاز فحص CI التلقائي لصحة البنية وخلوها من الأسرار والعناوين الخاصة"],
          ["0", "منافذ خارجية مفتوحة (ربط محلي مع ملف Cloudflare Tunnel اختياري)"],
        ],
        limits: [
          "الوضع الخفيف بـ SQLite موجّه لأجهزة 4 GB؛ أما الضغط العالي المتزامن فيستخدم وضع الطوابير المرفق (Postgres + Redis).",
        ],
      },
      learned: [
        "تحديد الذاكرة وتنظيف سجل التشغيل أهم على جهاز 4 GB من السرعة القصوى.",
        "التعامل مع ملفات n8n ككود مفحوص بـ CI يمنع تسريب الأسرار بالخطأ.",
      ],
    },
  },
  {
    slug: "guarded-agent-template",
    status: "live",
    tool: ["ai-visual"],
    repo: "https://github.com/moutaz121493/guarded-agent-template",
    tags: ["Agentic AI", "FastAPI", "LLM Evals", "HITL", "Cost Guard"],
    flow: ["Untrusted Input", "Injection Screen", "Atomic Budget Reserve", "Bounded Tool Loop", "HITL Gate / JSON Trace"],
    en: {
      title: "Guarded AI agent",
      tagline: "A bounded, measurable Agentic AI microservice with atomic SQLite cost caps, HITL gates, and CI evals.",
      problem: "Many agent demos run unbounded loops with no cost limit, no safety boundary on mutating tools, and no automated tests. I wanted a small template that brings embedded-systems discipline to LLM agents.",
      decisions: [
        "Every tool is explicitly classified as read-only or mutating; mutating tools pause and require an ephemeral approval code via /v1/approve.",
        "Atomic SQLite budget ledger reserves max cost before calling an LLM and settles actual spend afterward.",
        "Ships a 12-case multilingual (EN/DE/AR) golden evaluation suite that runs in GitHub Actions on every push.",
      ],
      evidence: {
        asof: "Measured on Raspberry Pi 5 & verified in GitHub Actions CI",
        stats: [
          ["12 / 12", "multilingual (EN / DE / AR) golden evaluation cases passing in GitHub Actions CI"],
          ["1.9 ms", "deterministic pre-LLM prompt-injection block latency at $0.0000 token spend"],
          ["0.66 s", "median live response latency on Pi 5 with Groq inference & atomic SQLite budget lock"],
          ["43 MB", "steady-state FastAPI container RAM footprint running 24/7 on the 4 GB Pi 5"],
        ],
        limits: [
          "Pre-LLM regex screening catches known override/role-hijack patterns; subtle indirect injections inside tool outputs still rely on strict read/mutate tool separation and 202 HITL approval.",
        ],
      },
      learned: [
        "Deterministic guardrails before the model call catch prompt injections at zero token cost.",
        "A mock planner mode makes CI evals fast, reproducible, and free to run.",
      ],
    },
    de: {
      title: "Abgesicherter KI-Agent",
      tagline: "Ein begrenzter, messbarer Agentic-AI-Microservice mit atomarem SQLite-Kostenlimit, HITL-Gates und CI-Evals.",
      problem: "Viele Agent-Demos laufen in unbegrenzten Schleifen ohne Kostenlimit, ohne Schutz bei schreibenden Tools und ohne Tests. Ich wollte ein kompaktes Template mit Embedded-Disziplin für LLM-Agenten.",
      decisions: [
        "Jedes Tool ist explizit als lesend oder verändernd markiert; verändernde Tools pausieren und erfordern einen kurzlebigen Freigabecode über /v1/approve.",
        "Ein atomares SQLite-Budgetbuch reserviert Maximalkosten vor dem Modellaufruf und verbucht danach die echten Kosten.",
        "Enthält eine 12-teilige mehrsprachige Eval-Suite (EN/DE/AR), die bei jedem Push in GitHub Actions läuft.",
      ],
      evidence: {
        asof: "Gemessen auf Raspberry Pi 5 & geprüft in GitHub Actions CI",
        stats: [
          ["12 / 12", "mehrsprachige Golden-Evals (EN / DE / AR) bestehen in GitHub Actions CI"],
          ["1,9 ms", "deterministische Vorab-Blockade von Prompt-Injections bei $0,0000 Token-Kosten"],
          ["0,66 s", "mittlere Antwortzeit live auf dem Pi 5 mit Groq-Inferenz & atomarem SQLite-Budgetbuch"],
          ["43 MB", "konstanter RAM-Verbrauch des FastAPI-Dienstes im 24/7-Betrieb auf dem Pi 5"],
        ],
        limits: [
          "Regex-Vorfilter stoppen bekannte Override-Muster sofort; indirekte Angriffe in Tool-Daten werden über die strikte Trennung von Lese- und Schreib-Tools (202 HITL) abgefangen.",
        ],
      },
      learned: [
        "Deterministische Guardrails vor dem Modellaufruf blockieren Prompt-Injections ohne Token-Kosten.",
        "Ein Mock-Planner macht CI-Evals schnell, reproduzierbar und kostenlos.",
      ],
    },
    ar: {
      title: "وكيل ذكاء اصطناعي محمي",
      tagline: "خدمة Agentic AI محدودة وقابلة للقياس مع سقف تكلفة ذري بـ SQLite، بوابات موافقة بشرية، وتقييم تلقائي في CI.",
      problem: "كثير من مشاريع الوكلاء تعمل بحلقات غير محدودة بلا سقف تكلفة ولا حماية للأدوات التغييرية ولا اختبارات آلية. أردت قالباً خفيفاً يطبّق انضباط الأنظمة المدمجة على وكلاء الـ LLM.",
      decisions: [
        "تصنيف صريح لكل أداة كقراءة فقط أو تغييرية؛ الأدوات التغييرية تتوقف وتطلب رمز موافقة مؤقت عبر /v1/approve.",
        "دفتر ميزانية ذري بـ SQLite يحجز أقصى تكلفة قبل استدعاء النموذج ويسوّي التكلفة الفعلية بعده.",
        "يتضمن مجموعة تقييم ذهبية من 12 حالة متعددة اللغات (EN/DE/AR) تعمل تلقائياً في GitHub Actions.",
      ],
      evidence: {
        asof: "مقاس على Raspberry Pi 5 ومفحوص عبر GitHub Actions CI",
        stats: [
          ["12 / 12", "حالة تقييم ذهبية متعددة اللغات (EN / DE / AR) تنجح تلقائياً في CI"],
          ["1.9 ms", "زمن إيقاف حقن الأوامر قبل استدعاء النموذج بتكلفة $0.0000"],
          ["0.66 ث", "متوسط زمن الاستجابة الفعلي على Pi 5 مع Groq وقفل الميزانية الذري"],
          ["43 MB", "استهلاك الذاكرة المستقر لخدمة FastAPI على مدار الساعة"],
        ],
        limits: [
          "الفلتر المسبق يصدّ أنماط التلاعب المباشرة المعروفة، بينما تعتمد الحماية من الحقن غير المباشر على فصل أدوات القراءة عن التعديل وبوابة الموافقة البشرية (202 HITL).",
        ],
      },
      learned: [
        "الحواجز الحتمية قبل استدعاء النموذج توقف محاولات حقن الأوامر بتكلفة صفر.",
        "وجود وضع محاكاة يجعل اختبارات CI سريعة وقابلة للتكرار ومجانية.",
      ],
    },
  },
  {
    slug: "whatsapp-agent-kit",
    status: "live",
    tool: ["ai-visual"],
    repo: "https://github.com/moutaz121493/whatsapp-agent-kit",
    tags: ["WhatsApp Cloud API", "Agentic AI", "HITL", "n8n", "FastAPI"],
    flow: ["WhatsApp (Text / Voice)", "HMAC + Allowlist", "Media Adapter", "Guarded Agent", "HITL YES/NO Reply"],
    en: {
      title: "WhatsApp AI agent kit",
      tagline: "Secure WhatsApp AI agent template with HMAC verification, a sender allowlist, real voice-note transcription (Whisper), human approvals and a local /demo simulator.",
      problem: "Connecting an AI agent to WhatsApp in a portfolio repo is hard to test without Meta Business credentials and easy to misconfigure insecurely.",
      decisions: [
        "Verifies Meta's X-Hub-Signature-256 header in constant time and enforces a deny-by-default E.164 sender allowlist.",
        "Stores Human-in-the-Loop approval codes in SQLite bound to the originating sender with a 5-minute TTL.",
        "Includes a built-in /demo web chat simulator and an n8n router workflow so anyone can test text, real voice notes and approvals locally in under a minute.",
      ],
      evidence: {
        asof: "Measured live via Meta Cloud API & Whisper on Raspberry Pi 5",
        stats: [
          ["1.3 s", "end-to-end real voice note → Whisper transcription → guarded answer (EN & AR)"],
          ["0.4 s", "speech-to-text latency via Whisper (Groq) before intent routing"],
          ["5 min", "TTL on sender-bound SQLite Human-in-the-Loop approval codes"],
          ["HMAC-256", "constant-time X-Hub-Signature-256 verification + deny-by-default E.164 allowlist"],
        ],
        limits: [
          "Public template simulator (/demo) mocks Meta media download locally so contributors can test without Meta Business keys; live deployment requires a verified Cloud API webhook.",
        ],
      },
      learned: [
        "Binding approval codes to the sender identity prevents cross-user confirmation bugs.",
        "Shipping a zero-credential local simulator makes an infrastructure template immediately verifiable.",
      ],
    },
    de: {
      title: "WhatsApp-KI-Agent-Kit",
      tagline: "Sicheres WhatsApp-KI-Agent-Template mit HMAC-Prüfung, Absender-Allowlist, echter Sprachnotiz-Transkription (Whisper), menschlichen Freigaben und lokalem /demo-Simulator.",
      problem: "Einen KI-Agenten in einem Portfolio-Repo an WhatsApp anzubinden ist ohne Meta-Business-Zugang schwer testbar und schnell unsicher konfiguriert.",
      decisions: [
        "Prüft Metas X-Hub-Signature-256 in konstanter Zeit und erzwingt eine Deny-by-Default-Allowlist für E.164-Nummern.",
        "Speichert HITL-Freigabecodes mit 5-Minuten-TTL sendergebunden in SQLite.",
        "Enthält einen lokalen /demo-Chat-Simulator und einen n8n-Router-Workflow, damit Text, echte Sprachnotizen und Freigaben lokal in unter einer Minute testbar sind.",
      ],
      evidence: {
        asof: "Live gemessen über Meta Cloud API & Whisper auf dem Raspberry Pi 5",
        stats: [
          ["1,3 s", "echte Sprachnotiz → Whisper-Transkription → geprüfte Antwort (EN & AR)"],
          ["0,4 s", "Spracherkennungslatenz über Whisper (Groq) vor dem Routing"],
          ["5 Min.", "Gültigkeitsdauer sendergebundener SQLite-HITL-Freigabecodes"],
          ["HMAC-256", "zeitkonstante X-Hub-Signature-256-Prüfung + strikte E.164-Allowlist"],
        ],
        limits: [
          "Der eingebaute /demo-Simulator emuliert den Meta-Mediendownload lokal zum Soforttest ohne API-Keys; der Echtbetrieb erfordert einen verifizierten Meta-Webhook.",
        ],
      },
      learned: [
        "Sendergebundene Freigabecodes verhindern Bestätigungen durch unbefugte Nutzer.",
        "Ein lokaler Simulator ohne Zugangsdaten macht Infrastruktur-Templates sofort prüfbar.",
      ],
    },
    ar: {
      title: "حزمة وكيل ذكاء اصطناعي لواتساب",
      tagline: "قالب وكيل ذكاء اصطناعي آمن لواتساب مع تحقق HMAC وقائمة سماح وتفريغ نصي حقيقي للرسائل الصوتية (Whisper) وموافقات بشرية ومحاكي محلي.",
      problem: "ربط وكيل ذكاء اصطناعي بواتساب في مستودع مفتوح يصعب اختباره بدون حساب Meta Business، ويسهل تهيئته بطريقة غير آمنة.",
      decisions: [
        "تحقق بزمن ثابت من توقيع X-Hub-Signature-256 مع قائمة سماح صارمة للأرقام (رفض افتراضي).",
        "تخزين رموز الموافقة البشرية (HITL) في SQLite مرتبطة بالمرسِل مع صلاحية 5 دقائق.",
        "يتضمن محاكي دردشة مدمج على /demo وملف n8n router لتجربة الرسائل النصية والصوتية الحقيقية والموافقات محلياً في أقل من دقيقة.",
      ],
      evidence: {
        asof: "مقاس فعلياً عبر Meta Cloud API و Whisper على Raspberry Pi 5",
        stats: [
          ["1.3 ث", "من رسالة صوتية حقيقية عبر Whisper حتى الإجابة المحمية (بالعربية والإنجليزية)"],
          ["0.4 ث", "زمن تحويل الصوت إلى نص عبر Whisper ‏(Groq)"],
          ["5 دقائق", "صلاحية رمز الموافقة البشرية المرتبط برقم المرسِل في SQLite"],
          ["HMAC-256", "تحقق بزمن ثابت من توقيع Meta مع قائمة سماح صارمة للأرقام"],
        ],
        limits: [
          "يحاكي مسار /demo المحلي تحميل الوسائط للتجربة الفورية بدون مفاتيح Meta؛ أما التشغيل الفعلي فيتطلب ربط Webhook موثّق.",
        ],
      },
      learned: [
        "ربط رمز الموافقة بهوية المرسِل يمنع أي تداخل أو تأكيد غير مصرح به.",
        "توفير محاكي محلي بدون مفاتيح يجعل القالب قابلاً للتجربة الفورية.",
      ],
    },
  },
];
