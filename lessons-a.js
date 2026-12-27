/* ========== DATA ========== */
const FAMILIES = [
  { id: "detect", label: "Detect & respond" },
  { id: "edge", label: "Edge & data" },
  { id: "identity", label: "Identity" },
  { id: "resilience", label: "Stay up" },
  { id: "crypto", label: "Cryptography" },
  { id: "frameworks", label: "Frameworks" }
];

const ANGLES = [
  "a kitchen-table analogy",
  "a Monday-morning story",
  "what usually breaks",
  "how to say it in an interview"
];

const LESSONS = [
  {
    id: "edr", family: "detect", title: "EDR", aka: "Endpoint detection and response",
    promise: "A sensor on the laptop or server that notices bad behavior, not just bad file names.",
    plain: [
      "EDR watches what programs actually do on a machine: which process started which other process, what files changed, and where the device tried to connect.",
      "Classic antivirus mostly asks, “Have I seen this file before?” EDR asks, “Is this behavior strange?” Excel launching PowerShell at 2am is strange even if every file hash is unknown.",
      "Response is the second half. An analyst can isolate one host, pull the process tree, and keep evidence without wiping the floor."
    ],
    analogy: "Antivirus is a bouncer with a list of banned faces. EDR is a supervisor watching how people move through the building.",
    monday: "Finance laptop launches PowerShell from Excel at 02:14 and calls a rare address. The hash is clean. Isolate that one host, keep the process tree, check the rest of the payroll group.",
    pieces: ["Agent on each endpoint", "Process, file, and network telemetry", "Behavior detections, not only signatures", "Console to isolate and investigate", "Retention for last week’s questions"],
    notThis: "EDR is not a network firewall and not XDR. It sees the endpoint deeply. It does not, by itself, merge email, identity, and cloud into one story.",
    breaks: "Agents missing on new images. Wide exclusions. Isolation that nobody is allowed to click. Alerts with no owner.",
    interviewQ: "How is EDR different from antivirus?",
    interviewA: "Antivirus is mostly signature and reputation. EDR records behavior — process lineage, file writes, connections — so it catches a trusted tool used badly, and lets an analyst isolate the host without destroying evidence.",
    ties: ["NIST CSF: Detect (DE.CM), Respond (RS.MA)", "MITRE ATT&CK: Execution, Persistence, Defense Evasion telemetry", "ISO 27001: A.8.7 malware, A.8.15 logging, A.8.16 monitoring", "SOC 2: CC7 system operations"]
  },
  {
    id: "xdr", family: "detect", title: "XDR", aka: "Extended detection and response",
    promise: "One incident story across laptop, inbox, login, and cloud — not four lonely alerts.",
    plain: [
      "XDR correlates endpoint, identity, email, network, and often cloud into one timeline.",
      "Three mild alerts can be one attack: a phish delivered, an unusual-country login, then a beacon on the laptop.",
      "If the vendor only renamed EDR and nothing shares a timeline, it is XDR on a slide. Ask whether you can pivot from a login to the process that ran five minutes later."
    ],
    analogy: "EDR is one camera in the lobby. XDR is the guard watching lobby, badge reader, and loading dock on one screen.",
    monday: "Sales clicks a lure. Mail logs the click. SSO shows a new city. Laptop drops a scheduled task. Treat it as one case: contain mailbox, revoke sessions, isolate host.",
    pieces: ["Connectors into endpoint, identity, email, network, cloud", "Shared timeline and common identity", "Correlation that merges weak signals", "One case queue with response actions"],
    notThis: "XDR does not replace a firewall, WAF, or backup. More logos are not the same as correlation.",
    breaks: "Connectors installed but identities never matched. Alerts with no owner. Response actions that are display-only.",
    interviewQ: "What would you ask a vendor who says they have XDR?",
    interviewA: "Which data sources land on one timeline, how a person is correlated, and whether I can isolate or revoke from that same case. Export-to-SIEM alone is log shipping, not XDR.",
    ties: ["NIST CSF: DE.AE analysis, Respond", "MITRE: Initial Access + Credential Access + Execution together", "ISO 27001: A.8.16, A.5.24–A.5.26 incident controls", "SOC 2: CC7 monitoring"]
  },
  {
    id: "dlp", family: "edge", title: "DLP", aka: "Data loss prevention",
    promise: "Notices when sensitive data is about to leave, or is sitting where it should not.",
    plain: [
      "DLP watches exits: email, USB, chat upload, public links. It finds sensitive data with patterns, labels, or exact fingerprints of known files.",
      "There is data in motion, at rest, and in use. Mature programs start in monitor mode. Block mode on day one stops the business.",
      "A photo of a spreadsheet on a personal phone is a hole the mail gateway never sees. Say that limitation out loud."
    ],
    analogy: "A museum tag on the paintings, plus a sensor at the door. A photo of the painting still walks out.",
    monday: "Sales attaches the customer export to a personal inbox. DLP holds the message. Give them an approved offline path so they do not invent a worse one.",
    pieces: ["Clear definition of sensitive types", "Discovery on mail, web, endpoints, cloud", "Labels and fingerprints, not only regex", "Response ladder: log, warn, justify, block", "Exception path with owner and expiry"],
    notThis: "DLP is not encryption and not a backup. Encryption protects a stolen disk. DLP tries to stop the wrong send.",
    breaks: "Blocking too early. Patterns so noisy that alerts are ignored. No owner for exceptions.",
    interviewQ: "Where does DLP fail even when configured well?",
    interviewA: "When data changes shape: screenshot, photo, retyped list, or a locked archive inspection cannot open. Start with a few data types in monitor mode and measure false positives before you block.",
    ties: ["NIST CSF: PR.DS data security", "ISO 27001: A.8.12 data leakage prevention, A.5.12–A.5.13 classification", "SOC 2: Confidentiality if in scope", "MITRE: Exfiltration"]
  },
  {
    id: "firewall", family: "edge", title: "Firewall", aka: "Network firewall",
    promise: "A gate between networks that allows or denies traffic by address, port, and connection state.",
    plain: [
      "A firewall decides which conversations may pass using source, destination, protocol, and port.",
      "A stateful firewall remembers conversations. Outbound allowed means the return traffic is allowed without a wide inbound hole.",
      "Ports are a clue, not a personality. Port 443 usually means HTTPS, but a traditional firewall does not read the web request inside."
    ],
    analogy: "A reception desk that checks floor and appointment. It does not read the documents in your bag.",
    monday: "Payroll must be reachable by staff, not the internet. Ship staff-subnet to payroll on TCP 443. Reject any-any “just for today.”",
    pieces: ["Zones: outside, inside, sometimes DMZ", "Ordered policy plus implicit deny", "State tracking", "Logging of denies", "Change process"],
    notThis: "A firewall is not a WAF and not identity. “This IP is allowed” is not “this person is allowed.”",
    breaks: "Unreadable rule bases. Any-any rules. Logging off. Shadowed rules under a broad early allow.",
    interviewQ: "What does stateful mean?",
    interviewA: "The firewall tracks the connection it already allowed, so reply packets can return without a wide inbound rule. Stateless filtering treats every packet as a stranger.",
    ties: ["NIST CSF: PR.PS, PR.IR", "ISO 27001: A.8.20 networks, A.8.21 network services", "SOC 2: CC6 access boundaries", "MITRE: limits some Initial Access and C2 paths"]
  },
  {
    id: "ngfw", family: "edge", title: "NGFW", aka: "Next-generation firewall",
    promise: "A firewall that also asks which application and which user, not only which port.",
    plain: [
      "NGFW still does addresses, ports, and state, then adds application identification, user identity, and often IPS and threat feeds.",
      "Allowing TCP 443 is a door, not a purpose. Inside that door can be sanctioned SaaS or a personal file share. Policy can name the app and the group.",
      "Without TLS inspection, the NGFW mostly sees a door labeled 443."
    ],
    analogy: "The old desk checked your floor number. This desk also looks at the badge and what you are carrying.",
    monday: "Marketing’s IP range is allowed to 443 anywhere until decks leave through a personal cloud. Change policy to sanctioned apps for the group; log unknowns before blocking them all.",
    pieces: ["Everything a stateful firewall does", "App identification", "User and group from directory", "IPS signatures on traffic it can see", "Reviewed policy"],
    notThis: "An NGFW is not automatically a WAF. A WAF is built for HTTP in front of an application.",
    breaks: "TLS inspection on everything including banking. App control with no exceptions. Signatures in drop mode with no pilot.",
    interviewQ: "When does an NGFW still fail to see the application?",
    interviewA: "When traffic is encrypted and you are not inspecting TLS, or when a custom app hides as unknown SSL. I would say what we inspect, what we deliberately do not, and how unknowns are logged first.",
    ties: ["NIST CSF: PR.PS, DE.CM", "ISO 27001: A.8.20, A.8.21, A.8.23 web filtering", "SOC 2: CC6 and CC7", "MITRE: C2 and some exfiltration paths"]
  },
  {
    id: "waf", family: "edge", title: "WAF", aka: "Web application firewall",
    promise: "Sits in front of a website and blocks attacks inside the HTTP request, not just the port.",
    plain: [
      "A WAF protects a site or API. The network firewall may already allow 443. The WAF reads path, headers, cookies, and arguments for SQLi, XSS, and noisy bots.",
      "It can be a box, a cloud service, or software on the server. What matters is that it understands web traffic.",
      "Start in monitor mode, learn the app, then block. A default profile on Friday afternoon breaks checkout."
    ],
    analogy: "The building door let the person into the lobby. The WAF is the clerk at the counter who refuses a form filled in like a trick.",
    monday: "Storefront is open on 443. Database sees queries that did not come from the app. WAF logs the size parameter injection. Move the rule from alert to block and fix the code to use parameters.",
    pieces: ["Placement in front of the site with TLS where it must read the request", "Signatures plus app-specific rules", "Bot and rate controls", "Allowlists for partners and health checks", "Logs with rule and path"],
    notThis: "A WAF does not patch the application. It buys time. It does not replace a network firewall.",
    breaks: "Block mode on a default profile. Permanent “allow all from partner.” No TLS visibility. Logs nobody reads.",
    interviewQ: "The firewall already allows 443. Why a WAF?",
    interviewA: "Because 443 is supposed to be open for a public site. The attack is inside a normal web request. The firewall sees an allowed port. The WAF sees a parameter trying to change the database query. Still fix the code.",
    ties: ["NIST CSF: PR.PS, DE.CM", "ISO 27001: A.8.20–A.8.21 and secure development A.8.25+", "SOC 2: CC6, CC7, CC8 for rule changes", "MITRE: Initial Access against public apps"]
  },
  {
    id: "honeypot", family: "detect", title: "Honeypot", aka: "Decoy system",
    promise: "A system that looks tempting and does nothing real, so any attention it gets is a signal.",
    plain: [
      "A honeypot pretends to be a server, database, or share. Nobody in the company should need it. Almost any connection is interesting.",
      "Low-interaction decoys log the attempt safely. High-interaction ones learn more and can be taken over if built carelessly.",
      "A honeytoken is smaller: a fake password, API key, or file that alarms when opened. Do not hack back."
    ],
    analogy: "A spare wallet in a drawer with marked paper and a tracker. If it moves, you learn something. Do not put real salary in it.",
    monday: "Fake finance share on an isolated segment. Contractor laptop tries passwords. Investigate the source account. The decoy holds no real data and cannot reach payroll.",
    pieces: ["Believable name, minimal service", "No real data, no reused passwords", "Tight isolation", "Alert on any talk", "Observe on your systems only"],
    notThis: "Not a firewall, not a backup, not permission to counter-attack. Production still needs patches and monitoring.",
    breaks: "Real credentials “for realism.” Decoy that can route inside. Alerts that page nobody. Names so fake only your scanners touch them.",
    interviewQ: "Why is one honeypot connection often more interesting than one IDS alert on production?",
    interviewA: "Production has lots of legitimate traffic. A honeypot should have none, so the connection itself is the anomaly. You only see attackers who bother with the decoy.",
    ties: ["NIST CSF: Detect DE.CM, DE.AE", "MITRE: Discovery and Credential Access attempts", "ISO 27001: A.8.16 monitoring, A.8.22 network segregation", "SOC 2: optional feed into CC7"]
  },
  {
    id: "ids", family: "detect", title: "IDS", aka: "Intrusion detection system",
    promise: "Watches traffic or a host and raises a hand. It does not, by itself, stop the packet.",
    plain: [
      "IDS inspects network traffic (NIDS) or host activity (HIDS) and alerts on signatures or anomalies. Detection is the product. Blocking is not.",
      "Signatures catch known patterns. Anomaly detection catches the odd and also pages you when payroll runs differently on the last Friday.",
      "A network IDS often sees a copy of traffic. If the sensor dies, the business continues — and you go blind."
    ],
    analogy: "A smoke alarm. Valuable because it shouts. It does not put the fire out.",
    monday: "IDS flags a known scan against the VPN gateway. Gateway healthy, firewall shows denies. Record it, confirm the door held, tune only if noise drowns real alerts.",
    pieces: ["Sensors on a traffic copy or host agent", "Current signatures plus a few trusted anomaly rules", "Owned alert queue", "Tuning notes for this business"],
    notThis: "Not an IPS. If the question is “how do you stop the packet,” IDS is the wrong tool to claim.",
    breaks: "Old signatures. Sensor on a link that no longer gets a full copy. Thousands of unowned alerts. Encrypted traffic nobody admits is invisible.",
    interviewQ: "Where do you put a network IDS, and what if it fails?",
    interviewA: "Usually off to the side on a span or tap. If it fails, production keeps flowing and you go blind until someone notices the silence. Safer than inline, which is why IDS alone is not a blocking control.",
    ties: ["NIST CSF: DE.CM, DE.AE", "ISO 27001: A.8.15, A.8.16", "SOC 2: CC7", "MITRE: alerts on known procedures you can see"]
  },
  {
    id: "ips", family: "detect", title: "IPS", aka: "Intrusion prevention system",
    promise: "An IDS that sits in the path and can drop the traffic. A false positive becomes an outage.",
    plain: [
      "IPS is detection with permission to drop. True positives stop an exploit. False positives stop payroll.",
      "Rules earn their way: detect first, measure, then prevent.",
      "Many NGFWs include an IPS engine. Inline plus automatic drop is a production change, not a checkbox."
    ],
    analogy: "The smoke alarm is now wired to the sprinklers. Test the zones before you arm them.",
    monday: "New signature matches the app’s health check. Leave it alerting, patch the library, promote only when precise. Payroll does not learn about the signature via an outage.",
    pieces: ["Inline placement", "Chosen fail mode: open or closed", "Signatures in detect, then a smaller set in prevent", "Fast rollback for a bad rule"],
    notThis: "IPS is not a patch. Dropping one string does not fix vulnerable code. Not the same as a WAF.",
    breaks: "Everything set to drop on day one. No owner who can disable a signature on Saturday. Fail-closed on a box the business did not know was in the path.",
    interviewQ: "Why not run every rule in prevent mode?",
    interviewA: "Because a false positive inline is an outage. Run new signatures in detect, confirm they are not matching legitimate traffic, then move the precise ones to drop with a named owner who can revert.",
    ties: ["NIST CSF: Protect + Detect", "ISO 27001: A.8.20, A.8.16, A.8.32 change management", "SOC 2: CC7, CC8", "MITRE: interrupts known techniques in visible traffic"]
  },
  {
    id: "cryptography", family: "crypto", title: "Cryptography", aka: "Practical crypto for defenders",
    promise: "The toolkit for secrecy, tamper-evidence, and proving who sent something — plus the key problem underneath.",
    plain: [
      "Four words cover most interviews: confidentiality, integrity, authenticity, and key management.",
      "Symmetric encryption (one shared secret, fast, AES) for bulk data. Asymmetric (key pair) for agreeing session keys and digital signatures. A signature is not encryption.",
      "A hash is a fingerprint. You cannot turn it back into the file. Passwords should be salted and hashed with a slow function — not encrypted. TLS protects data in transit. Disk encryption protects data at rest. One does not replace the other."
    ],
    analogy: "A locked case, a wax seal that snaps if opened, and the awkward question of who holds the spare key.",
    monday: "New service “encrypts passwords” with a key in the same config file. Send it back. Use slow salted hashes for passwords, platform key service for secrets that must be reversible, TLS in transit.",
    pieces: ["AES for bulk, modern TLS for transit", "Key pairs for signatures and key agreement", "Slow salted hashes for passwords", "Key service: access, rotation, loss plan", "Certificates checked, not clicked through"],
    notThis: "Base64 is not encryption. A hash is not encryption. “We have TLS” does not mean the disk is protected.",
    breaks: "Keys in git. Encryption without a plan for losing the key. Password encryption instead of hashing. Permanent TLS exceptions with no expiry.",
    interviewQ: "Why hash passwords instead of encrypting them?",
    interviewA: "The service only needs to check a guess, not recover the password. A slow salted hash does that. Encryption is reversible to anyone with the key. Hashing does not replace TLS or disk encryption.",
    ties: ["NIST CSF: PR.DS", "ISO 27001: A.8.24 cryptography, A.5.17 authentication information", "SOC 2: CC6 and keys that protect access", "MITRE: weak crypto under Credential Access"]
  }
];
