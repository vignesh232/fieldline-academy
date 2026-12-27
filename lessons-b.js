LESSONS = LESSONS.concat([
{
    id: "acls", family: "edge", title: "ACLs", aka: "Access control lists",
    promise: "An ordered list of permit and deny rules. On many devices, the first match wins.",
    plain: [
      "An ACL is a list of who may pass. You meet them on routers, firewalls, file shares, and in the cloud under names like security group.",
      "On a traditional router ACL, first match wins. A permit-any near the top makes careful denies below it dead. There is usually an implicit deny at the end.",
      "Cloud cousins differ. An AWS security group is a stateful allow-list, not a sequential first-match script. Azure NSGs use priority and can deny. Do not reuse one mental model for both."
    ],
    analogy: "A nightclub list read from the top. If line two says “everyone,” line twenty never gets a look.",
    monday: "Contractor needs one jump host from one address. New rule is careful. Audit finds an older permit-any above it. Delete the broad rule. Do not add a third hope.",
    pieces: ["Direction and interface or cloud scope", "Ordered rules unless the platform says otherwise", "Permit and deny with implicit deny you can describe", "Comments and an owner", "Hit counts before you remove a rule"],
    notThis: "“This subnet may connect” is not “this employee may approve payments.” That second sentence is IAM.",
    breaks: "Rule order nobody has drawn. Temporary permits with no expiry. Assuming cloud SGs work like Cisco extended ACLs.",
    interviewQ: "Router ACL vs AWS security group?",
    interviewA: "Classic router ACL is sequential, first match wins, can deny explicitly. AWS security group is a stateful allow-list evaluated as a set of allows. I would not reuse one model for both.",
    ties: ["NIST CSF: PR.AA, PR.PS", "ISO 27001: A.8.20 for network rules, A.5.15 for people and files", "SOC 2: CC6", "MITRE: can limit Lateral Movement paths"]
  },
  {
    id: "load-balancers", family: "resilience", title: "Load balancers", aka: "Traffic distribution",
    promise: "Spreads work across servers and stops sending people to a server that has already fallen over.",
    plain: [
      "A load balancer sits in front of a pool and hands each request to one server. Capacity and survival. It does not fix a broken app; it walks around it.",
      "Layer 4 balances connections (IP and port). Layer 7 understands HTTP and can route by URL or stick a session to a node.",
      "Health checks should test the thing users need — not only “the TCP port opened.”"
    ],
    analogy: "The person at a busy lunch counter who points you at an open till, not a frozen one. They do not cook the food.",
    monday: "Three web nodes. Node two returns errors but port 443 still accepts. Health check only tested the port. Point the check at a real health URL that fails if the database is gone.",
    pieces: ["Virtual address users call", "Pool of real servers", "Honest health check", "Algorithm and conscious sticky-session choice", "Timeouts so a dead node does not hold a customer forever"],
    notThis: "Not a backup, not a firewall, not a second data center. One rack loses power and every node dies together.",
    breaks: "Health checks that lie. Sticky sessions pinning everyone to one warm node. One balancer with no pair.",
    interviewQ: "Layer 4 vs layer 7 balancing?",
    interviewA: "Layer 4 distributes connections using address and port. Layer 7 understands HTTP, so it can choose a pool from the URL or host header and stick a session. Layer 7 sees more and breaks in more interesting ways.",
    ties: ["NIST CSF: PR.IR resilience", "ISO 27001: A.8.14 redundancy, A.8.6 capacity", "SOC 2: Availability (A1) if in scope", "Not a detection control"]
  },
  {
    id: "cluster-failover", family: "resilience", title: "Cluster failover", aka: "Taking over when a node dies",
    promise: "More than one node can do the job, and they have agreed what happens when one stops answering.",
    plain: [
      "A cluster presents one service. Failover moves the job when a node fails. It keeps the service up. A backup restores destroyed data. You usually need both.",
      "Active-passive: one works, one waits. Active-active: several work, survivors absorb the load.",
      "Split brain: the link dies and each side thinks it is in charge. Quorum and fencing stop that. Two nodes with no third vote have no majority."
    ],
    analogy: "Two pilots and one set of controls. If both grab the controls because each thinks the other fainted, that is split brain.",
    monday: "Firewall pair fails over on purpose. Half the remote tunnels were only on the old active node. The test found the gap on a Tuesday. Sync config, test again.",
    pieces: ["Shared name or virtual address that can move", "Heartbeat and clear winner rule", "Fencing or quorum", "Shared or rebuildable state", "Planned test with a clock"],
    notThis: "Failover is not backup. Two nodes that both delete the same database will delete it twice. Untested cluster is a document, not a capability.",
    breaks: "Two-node cluster with a single link and no witness. Configuration drift. Failover IP the surrounding firewalls do not allow.",
    interviewQ: "What is split brain, and why is a two-node cluster tricky?",
    interviewA: "Nodes lose sight of each other and each decides it is in charge. With only two nodes there is no majority if the link fails. You need a witness or fencing. And I would test it.",
    ties: ["NIST CSF: PR.IR, Recover RC.RP", "ISO 27001: A.8.14, A.5.30 continuity, A.8.13 backups", "SOC 2: Availability", "RTO is how fast you must return; RPO is how much data you can lose"]
  },
  {
    id: "iam", family: "identity", title: "IAM", aka: "Identity and access management",
    promise: "A reliable answer to who is asking, and a deliberate answer to what they are allowed to do.",
    plain: [
      "Identity is the record of a person, service, or device. Authentication is the proof. Authorization is the permission. Mix those three words and you sound vague.",
      "Joiner gets the role for the job, not a clone of a colleague. Mover loses the old role. Leaver loses access the same day, including SaaS outside SSO.",
      "Service accounts need an owner, a purpose, and an expiry. “The integration” is not an owner."
    ],
    analogy: "A badge office. The badge proves who you are. The doors that open are a separate decision. When you leave, they take the badge the same day.",
    monday: "Manager moves to operations. Still can approve payments, cannot see operations dashboard. Both are IAM failures. Fix joiner-mover-leaver fed by HR with a clock.",
    pieces: ["Source of truth for people and service accounts", "SSO and MFA", "Roles mapped to jobs, reviewed on a schedule", "Joiner, mover, leaver with a deadline", "Logs of who was granted what"],
    notThis: "IAM is not PAM. IAM is the whole population. PAM is extra discipline for accounts that can change the kingdom. A shared login called admin is not an identity.",
    breaks: "Orphaned accounts. Role clones that accumulate. SaaS outside SSO. Reviews everyone clicks through in one afternoon.",
    interviewQ: "Walk me through joiner, mover, leaver.",
    interviewA: "Joiner: HR creates the person, they get the role for the job, MFA is on. Mover: old role off when new role on. Leaver: SSO and connected apps off the same day, sessions revoked, shared secrets rotated. Measure ownerless accounts and leaver lag.",
    ties: ["NIST CSF: PR.AA, Govern GV.RR", "ISO 27001: A.5.15–A.5.18", "SOC 2: CC6", "MITRE: Valid Accounts"]
  },
  {
    id: "pam", family: "identity", title: "PAM", aka: "Privileged access management",
    promise: "Extra control for the accounts that can change security, money, or the platform itself.",
    plain: [
      "Privileged means domain admin, root, cloud owner, database admin, break-glass. Those accounts should not be used the way a mailbox is used.",
      "Vault the password, check it out for a reason, rotate when the session ends. Just-in-time means the right exists for the hour of the change, not forever on a laptop that also reads email.",
      "Separate the person from the privilege. Standing domain-admin on the daily laptop is how ransomware becomes company-wide."
    ],
    analogy: "Master keys to a hotel live in a safe, not on the housekeeper’s everyday lanyard. You sign one out and it goes back.",
    monday: "Deploy needs production database access for twenty minutes. Checkout from the vault after approval. Session recorded. Password rotates. Email account never had the right.",
    pieces: ["Inventory of privileged accounts including SaaS and break-glass", "Vault and rotation", "Just-in-time elevation with approval and expiry", "Separate admin identities", "Session logs", "Break-glass that alarms and rotates after use"],
    notThis: "PAM is not “we turned on MFA for email.” If everyone is an admin, the vault is a diary of a bad decision.",
    breaks: "Root password on a wiki. Vault bypass because on-call is slower than the incident. Break-glass with no alarm. Service accounts treated as not privileged.",
    interviewQ: "What would you vault first?",
    interviewA: "Accounts that can change identity, security, or production data: domain and cloud admins, database owners, firewall admins, break-glass. Separate them from email accounts, checkout just in time, rotate on return.",
    ties: ["NIST CSF: PR.AA", "ISO 27001: A.8.2 privileged access, A.5.18", "SOC 2: CC6 privileged access", "MITRE: Privilege Escalation, Valid Accounts"]
  },
  {
    id: "three-fa", family: "identity", title: "3FA", aka: "Three-factor authentication",
    promise: "Proof from three different kinds of evidence — not three passwords, and not a formal badge you can buy.",
    plain: [
      "A factor is a kind of evidence: something you know (password), something you have (phone app, hardware key), something you are (fingerprint on a device you hold).",
      "2FA uses two kinds. 3FA uses all three. “3FA” is a description, not a NIST certificate. NIST talks about authenticator types and assurance levels (AAL).",
      "Three weak checks are not stronger than one phishing-resistant factor. SMS is SIM-swappable. Prefer hardware keys or passkeys. Biometrics should unlock a local key, not be sent to a website as a password."
    ],
    analogy: "Lab door needs the combination, the badge, and a check that the badge is still on the enrolled person. Three copies of the combination are still one factor.",
    monday: "Admin portal already needs password and hardware key. Wire-release role adds a local biometric that unlocks the key. Recovery is in person, not SMS. The policy does not call the company “3FA certified.”",
    pieces: ["Know: a secret you can rotate", "Have: preferably phishing-resistant device", "Are: biometric that stays local", "Recovery that is slower and stronger", "Privacy note: no central raw fingerprint table"],
    notThis: "Not three passwords, not password + SMS + email, not the same as MFA. MFA means more than one factor. Two good factors beat three bad ones.",
    breaks: "Biometric that falls back to SMS. Shared hardware token in a drawer. Recovery codes on the laptop. Storing fingerprints server-side.",
    interviewQ: "Is three factors always stronger than two?",
    interviewA: "No. Factor quality matters. Password plus SMS plus email is three checks and still phishable. A hardware-backed passkey can be stronger. I judge the authenticators, recovery path, and whether biometrics leave the device.",
    ties: ["NIST CSF: PR.AA; NIST SP 800-63 AAL language", "ISO 27001: A.8.5 secure authentication", "SOC 2: CC6", "MITRE: MFA fatigue and phishing for credentials"]
  },
  {
    id: "nist-csf", family: "frameworks", title: "NIST CSF", aka: "Cybersecurity Framework 2.0",
    promise: "A shared language for cybersecurity outcomes. Not a law, not a product, and not a certificate.",
    plain: [
      "CSF 2.0 (2024) is the current version. Voluntary. Buying a tool does not make you CSF. Nobody hands you a CSF certificate.",
      "Six Functions: Govern (new in 2.0), Identify, Protect, Detect, Respond, Recover. Twenty-two Categories under them.",
      "Govern: GV.OC context, GV.RM risk strategy, GV.RR roles, GV.PO policy, GV.OV oversight, GV.SC supply chain. Identify: ID.AM assets, ID.RA risk, ID.IM improvement. Protect: PR.AA identity, PR.AT training, PR.DS data, PR.PS platform, PR.IR resilience. Detect: DE.CM monitoring, DE.AE analysis. Respond: RS.MA manage, RS.AN analyze, RS.CO communicate, RS.MI mitigate. Recover: RC.RP execute, RC.CO communicate.",
      "Use Current and Target Profiles. The gap is the work. Tiers (Partial through Adaptive) are context, not a trophy."
    ],
    analogy: "A building code written as outcomes. Hanging the code in the lobby does not mean the stairs hold.",
    monday: "CISO asked “are we aligned to NIST?” Honest pack: six-row table of what you can evidence today vs what this year will fund. Not a green heatmap with no evidence.",
    pieces: ["Six Functions, 22 Categories", "Current and Target Profiles", "Tiers as maturity context", "Crosswalk to controls you already run"],
    notThis: "Not MITRE ATT&CK. Not ISO 27001. CSF 1.1 answers that omit Govern are out of date.",
    breaks: "Heatmap green because a tool was purchased. Using Tiers as marketing. Mixing 1.1 subcategory codes into a 2.0 conversation.",
    interviewQ: "What changed in CSF 2.0, and what is a profile?",
    interviewA: "2.0 added Govern and reorganized Categories. Six Functions, 22 Categories. Current Profile is what you can evidence today. Target Profile is what this organization needs. The gap is the work. Not a certification.",
    ties: ["Top map for this academy", "Crosswalk to ISO 27001 and SOC 2", "ATT&CK fills Detect and Respond with adversary behavior"]
  },
  {
    id: "mitre-attack", family: "frameworks", title: "MITRE ATT&CK", aka: "Adversary tactics and techniques",
    promise: "A public encyclopedia of how intrusions proceed. You do not comply with it. You use it to see what you can detect.",
    plain: [
      "ATT&CK answers a different question from NIST or ISO. Those describe defender outcomes. ATT&CK describes adversary behavior.",
      "Tactic is the goal (why). Technique is a method (how). Sub-technique is more specific. Procedure is the exact steps one group used.",
      "Enterprise tactics: Reconnaissance, Resource Development, Initial Access, Execution, Persistence, Privilege Escalation, Defense Evasion, Credential Access, Discovery, Lateral Movement, Collection, Command and Control, Exfiltration, Impact. Not a strict left-to-right script.",
      "Coverage means your logs support specific techniques. A poster of the columns is not coverage. There is no ATT&CK certification."
    ],
    analogy: "A field guide to burglary methods, used by locksmiths. Owning the book does not lock your door.",
    monday: "Incident write-up stops saying “malware.” It says Initial Access via a spreadsheet lure, Execution of a child script, Command and Control to a rare address. Detection engineering checks those technique IDs against the EDR.",
    pieces: ["Tactics as columns", "Techniques and sub-techniques", "Detections mapped to techniques", "Honest gap list", "Shared IDs between purple team and detection engineering"],
    notThis: "Not a compliance framework. Not a list of vulnerabilities. Not permission to try techniques on systems you do not own.",
    breaks: "Percent-complete across every technique including ones that cannot apply. Mapping an alert to a tactic with no evidence. Matrix replacing basic logging.",
    interviewQ: "Tactic vs technique? Are we certified against ATT&CK?",
    interviewA: "Tactic is the objective, like Credential Access. Technique is one method for getting there. There is no ATT&CK certification. We use the IDs to describe incidents and see which methods our logs can support.",
    ties: ["NIST CSF Detect and Respond", "ISO 27001 A.8.16 monitoring", "SOC 2 CC7", "EDR/XDR/IDS as sensors graded by technique coverage"]
  },
  {
    id: "iso-27001", family: "frameworks", title: "ISO/IEC 27001", aka: "Information security management system",
    promise: "A management system you can be certified against: run security as a loop, then choose controls from a catalog of 93.",
    plain: [
      "Clauses 4–10 are the mandatory management system. Annex A is the 2022 control catalog: 93 controls in four themes (Organizational 37, People 8, Physical 14, Technological 34).",
      "Clause 4 context and scope. 5 leadership. 6 planning, risk, Statement of Applicability. 7 support. 8 operation. 9 evaluation and internal audit. 10 improvement.",
      "The SoA bridges risk treatment to Annex A. Certification is real, unlike CSF: an accredited body can certify the ISMS for a defined scope.",
      "2013 had 114 controls in 14 domains. If someone recites fourteen domains as current, they are describing the old edition. ISO 27002 is guidance; 27001 is the certifiable requirements."
    ],
    analogy: "A restaurant health system. Passing inspection is about the system running, not about owning a very expensive fridge you never turn on.",
    monday: "Auditor samples the SoA row for privileged access. Vault is claimed. Ask for three checkouts and a leaver ticket. Late leaver is a finding against the system, not a debate about vault fashion.",
    pieces: ["Scope", "Leadership and policy", "Risk assessment, treatment, SoA", "Competence and documents", "Operation", "Internal audit and management review", "Corrective action", "Annex A four themes"],
    notThis: "Not 27002. Not NIST CSF. Not SOC 2. One company can run both ISO and SOC 2; they are not aliases. The user’s “ISO 227001” is this standard — the number is 27001.",
    breaks: "Scope that hides the product. SoA copied from a template with no evidence. Internal audits by the person who built the control. Management review that is only a signature.",
    interviewQ: "Difference between clauses 4–10 and Annex A?",
    interviewA: "Clauses 4–10 are the management system you must operate. Annex A is the 2022 catalog of 93 controls in four themes, considered during risk treatment and recorded in the SoA. Certification looks at whether the system runs, not whether you bought every control.",
    ties: ["Crosswalk CSF Functions onto clauses", "SOC 2 overlaps on access, change, operations", "Academy controls map: IAM A.5.15–18, PAM A.8.2, crypto A.8.24, DLP A.8.12"]
  },
  {
    id: "soc-2", family: "frameworks", title: "SOC 2", aka: "Trust Services Criteria attestation",
    promise: "An independent CPA’s report about a service organization’s controls. Not a certification, and not “a firewall existed.”",
    plain: [
      "SOC 2 is an attestation for service organizations (SaaS, processors). A CPA firm examines controls against AICPA Trust Services Criteria and writes an opinion. Precise phrase: “we have a SOC 2 Type II report,” not “we are SOC 2 certified.”",
      "Five categories: Security (always in scope, common criteria CC1–CC9), plus optional Availability, Processing Integrity, Confidentiality, Privacy.",
      "CC1 control environment. CC2 communication. CC3 risk assessment. CC4 monitoring. CC5 control activities. CC6 logical and physical access. CC7 system operations. CC8 change management. CC9 risk mitigation.",
      "Type I: design at a point in time. Type II: design and operating effectiveness over a period. Buyers weight Type II more."
    ],
    analogy: "A health inspector’s written opinion about a cloud kitchen, handed to restaurants that want to trust it with their ingredients.",
    monday: "Customer asks for SOC 2. Send the current Type II covering Security and Availability, including the exception page. Hiding the exception is worse than the finding.",
    pieces: ["Scoped system description", "Categories in scope", "CC1–CC9 for Security", "Type I or Type II", "Sampleable evidence", "Exceptions written plainly"],
    notThis: "Not ISO 27001. Not PCI. Not a penetration test. A portal badge is not the report. Ask for period, categories, opinion, and exceptions.",
    breaks: "Controls in policy only. System description that forgot admin tools. Sampling season the week before the auditor. Calling a Type I a Type II in a contract.",
    interviewQ: "Type I vs Type II, and which categories are mandatory?",
    interviewA: "Type I is design at a point in time. Type II tests operation over a period. Security (CC1–CC9) is always in scope. The other four categories only when the organization commits to them. I would not say certified.",
    ties: ["CSF maps beside it", "ISO 27001 similar ground, different output", "ATT&CK sharpens CC7", "IAM/PAM → CC6, EDR/IDS → CC7, change → CC8"]
  }
]);
