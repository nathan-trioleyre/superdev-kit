---
theme: personal-data
sources:
  - https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre4
  - https://www.cnil.fr/fr/ce-quil-faut-savoir-sur-lanalyse-dimpact-relative-la-protection-des-donnees-aipd
  - https://www.cnil.fr/fr/guide-rgpd-du-developpeur
  - https://eur-lex.europa.eu/eli/reg/2016/679/oj
  - https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-42019-article-25-data-protection-design-and_en
last_verified: 2026-12-20
---
Practices for processing personal data in software (French and European context, including finance). They draw on the CNIL's GDPR guide for developers, the text of Regulation (EU) 2016/679 and the EDPB Guidelines 4/2019 on Article 25. They are not legal advice.

## Practices
- [judgment] Minimization: collect only the data strictly necessary for each purpose (CNIL, GDPR Article 5); review every form field and every personal data database column.
- [judgment] Protection by default: the initial settings process only the data necessary for each specific purpose (Article 25, paragraph 2); no optional collection box ticked by default.
- [judgment] Link each processing operation to a purpose and a legal basis (contract, legal obligation, consent...) documented in the code or the architecture documentation, and keep the record of processing activities up to date (Article 30).
- [judgment] Define a retention period for each data category, with three phases (active database, intermediate archiving, destruction or final archiving), and make it effective through automated purging or anonymization rather than manual.
- [judgment] Pseudonymize or encrypt personal data where possible (Article 32; recital 78 for pseudonymization), with a security level suited to the risk.
- [judgment] Encrypt all transmissions with TLS 1.2 or 1.3 (website and mobile app alike), never with SSL or in clear text.
- [judgment] Individual, unique identifiers for each user and each staff member: no shared account to access personal data.
- [judgment] Provide in the product for the exercise of data subjects' rights (access, rectification, erasure...) and state clearly where and how to exercise them; erasure must also reach backups, logs and copies according to their retention period.
- [judgment] Do not copy real personal data into development or test environments or into logs; use fictitious or anonymized data.
- [judgment] Assess the value of each library, SDK or third-party service before adding it: each one widens the attack surface and may receive personal data (processor to be covered by a contract, transfer outside the EU to be checked).
- [judgment] Provide a process for detecting and notifying data breaches: notification to the supervisory authority within 72 hours of becoming aware of it, where feasible (Article 33).
- [judgment] Before a processing operation likely to result in a high risk to individuals, check with the person in charge of compliance (DPO or lawyer) whether a data protection impact assessment (DPIA) is required: GDPR Article 35 requires it notably for the systematic and extensive evaluation of personal aspects based on automated processing (profiling) with significant effects, large-scale processing of special categories of data or criminal data, and systematic large-scale monitoring of a publicly accessible area; the CNIL publishes the list of processing operations concerned and a PIA tool.
